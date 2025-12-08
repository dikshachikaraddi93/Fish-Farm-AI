import express from 'express';
import multer from 'multer';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import WaterData from '../models/WaterData';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.mimetype === 'application/vnd.ms-excel' || 
        file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel files are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Parse uploaded file (CSV or Excel) into normalized rows
const parseUploadedFile = (buffer: Buffer, mimetype: string, originalname: string) => {
  const rows: any[] = [];

  // Helper to normalize header keys and extract fields
  const normalizeAndMap = (obj: any) => {
    const lower: Record<string, any> = {};
    Object.keys(obj).forEach(k => {
      const key = String(k).trim().toLowerCase();
      lower[key] = obj[k];
    });

    const get = (keys: string[]) => {
      for (const k of keys) {
        const found = Object.keys(lower).find(h => h.includes(k));
        if (found && lower[found] !== undefined && lower[found] !== null && String(lower[found]).trim() !== '') return lower[found];
      }
      return undefined;
    };

    const temperature = Number(get(['temp', 'temperature', 'temperature (c)', 'temperature(c)']));
    const dissolvedOxygen = Number(get(['do', 'dissolved', 'oxygen', 'dissolved oxygen', 'dissolvedoxygen']));
    const ammonia = Number(get(['ammonia', 'nh3']));
    const nitrate = Number(get(['nitrate', 'no3']));
    const fishLength = Number(get(['fish_length', 'fish length', 'length']));
    const timestampRaw = get(['created_at', 'created', 'date', 'time', 'timestamp', 'entry_id']);
    const ph = Number(get(['ph']));

    const row: any = {};
    if (!Number.isNaN(temperature)) row.temperature = temperature;
    if (!Number.isNaN(dissolvedOxygen)) row.dissolvedOxygen = dissolvedOxygen;
    if (!Number.isNaN(ammonia)) row.ammonia = ammonia;
    if (!Number.isNaN(nitrate)) row.nitrate = nitrate;
    if (!Number.isNaN(fishLength)) row.fishLength = fishLength;
    if (!Number.isNaN(ph)) row.ph = ph;
    if (timestampRaw) {
      const dt = new Date(timestampRaw as any);
      if (!Number.isNaN(dt.getTime())) row.timestamp = dt;
    }

    return row;
  };

  // If Excel file, parse with xlsx
  if (mimetype.includes('sheet') || originalname.toLowerCase().endsWith('.xlsx') || originalname.toLowerCase().endsWith('.xls')) {
    const wb = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = wb.SheetNames[0];
    const sheet = wb.Sheets[sheetName];
    const json = XLSX.utils.sheet_to_json(sheet, { defval: null });
    for (const r of json) {
      const mapped = normalizeAndMap(r);
      if (mapped.temperature !== undefined && mapped.dissolvedOxygen !== undefined) rows.push(mapped);
    }
    return rows;
  }

  // Otherwise assume CSV - parse with PapaParse for robust CSV handling
  const csv = buffer.toString('utf-8');
  const parsed = Papa.parse(csv, { header: true, dynamicTyping: true, skipEmptyLines: true });
  if (parsed && (parsed as any).data) {
    for (const r of (parsed as any).data) {
      const mapped = normalizeAndMap(r);
      if (mapped.temperature !== undefined && mapped.dissolvedOxygen !== undefined) rows.push(mapped);
    }
  }

  return rows;
};

// Assess fish condition and detect diseases based on parameters
const assessFishCondition = (temp: number, doVal: number, ammonia?: number, nitrate?: number, ph?: number) => {
  const issues: string[] = [];
  let condition = 'Good';

  // Temperature assessment
  if (temp < 12) issues.push('Severe Cold Stress');
  else if (temp < 20) issues.push('Cold Stress - Ich/Fin Rot risk');
  else if (temp >= 24 && temp <= 30) condition = 'Good'; // Optimal
  else if (temp > 30 && temp <= 32) issues.push('Warm Stress - Columnaris risk');
  else if (temp > 32 && temp <= 35) issues.push('High Temperature - Disease Susceptibility');
  else if (temp > 35) issues.push('Critical Heat Stress');

  // Dissolved Oxygen assessment
  if (doVal < 4) issues.push('Severe Hypoxia');
  else if (doVal < 5) issues.push('Low Oxygen Stress');
  else if (doVal < 6) issues.push('Suboptimal Oxygen');
  else if (doVal > 6) condition = condition === 'Good' ? 'Good' : condition;

  // Ammonia assessment
  if (ammonia !== undefined) {
    if (ammonia > 0.05) issues.push('Ammonia Toxicity');
    else if (ammonia > 0.02) issues.push('Elevated Ammonia');
  }

  // Nitrate assessment
  if (nitrate !== undefined) {
    if (nitrate > 80) issues.push('Dangerous Nitrate Levels');
    else if (nitrate > 40) issues.push('High Nitrate Stress');
    else if (nitrate > 20) issues.push('Moderate Nitrate Stress');
  }

  // pH assessment
  if (ph !== undefined) {
    if (ph < 5.5) issues.push('Severe Acid Stress');
    else if (ph < 6.5) issues.push('Low pH Stress');
    else if (ph > 8.5 && ph <= 10) issues.push('High pH Stress');
    else if (ph > 10) issues.push('Critical Alkalinity');
  }

  // Determine overall condition
  if (issues.length === 0) {
    condition = 'Excellent';
  } else if (issues.length === 1 && issues[0].includes('Suboptimal')) {
    condition = 'Fair';
  } else if (issues.length >= 2) {
    condition = 'Poor';
  }

  return { condition, diseases: issues.length > 0 ? issues : ['No disease risk'] };
};

// Analyze water data using comprehensive parameter ranges
const analyzeWaterData = (data: any[]) => {
  const totalReadings = data.length;
  if (totalReadings === 0) {
    return { avgTemperature: 0, avgDO: 0, avgAmmonia: 0, avgNitrate: 0, totalReadings: 0, avgFishLength: 0, condition: 'Unknown', diseases: [], alerts: [{ severity: 'error', message: 'No data to analyze' }], graphData: [] };
  }

  // Calculate averages only for present values
  const temps = data.filter(d => d.temperature !== undefined).map(d => d.temperature);
  const dos = data.filter(d => d.dissolvedOxygen !== undefined).map(d => d.dissolvedOxygen);
  const ammonias = data.filter(d => d.ammonia !== undefined).map(d => d.ammonia);
  const nitrates = data.filter(d => d.nitrate !== undefined).map(d => d.nitrate);
  const lengths = data.filter(d => d.fishLength !== undefined).map(d => d.fishLength);
  const phs = data.filter(d => d.ph !== undefined).map(d => d.ph);

  const avgTemperature = temps.length > 0 ? temps.reduce((a, b) => a + b, 0) / temps.length : 0;
  const avgDO = dos.length > 0 ? dos.reduce((a, b) => a + b, 0) / dos.length : 0;
  const avgAmmonia = ammonias.length > 0 ? ammonias.reduce((a, b) => a + b, 0) / ammonias.length : 0;
  const avgNitrate = nitrates.length > 0 ? nitrates.reduce((a, b) => a + b, 0) / nitrates.length : 0;
  const avgFishLength = lengths.length > 0 ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
  const avgPH = phs.length > 0 ? phs.reduce((a, b) => a + b, 0) / phs.length : 0;

  // Find min/max for each parameter
  const tempMin = temps.length > 0 ? Math.min(...temps) : 0;
  const tempMax = temps.length > 0 ? Math.max(...temps) : 0;
  const doMin = dos.length > 0 ? Math.min(...dos) : 0;
  const doMax = dos.length > 0 ? Math.max(...dos) : 0;

  // Assess fish condition and diseases based on averages
  const { condition, diseases } = assessFishCondition(avgTemperature, avgDO, avgAmmonia, avgNitrate, avgPH);

  const alerts = [];

  // --- Temperature Analysis (°C) ---
  if (avgTemperature < 12) {
    alerts.push({ severity: 'critical', parameter: 'Temperature', message: `Average ${avgTemperature.toFixed(1)}°C - Severe cold stress; high mortality risk` });
  } else if (avgTemperature < 20) {
    alerts.push({ severity: 'warning', parameter: 'Temperature', message: `Average ${avgTemperature.toFixed(1)}°C - Cold stress (Ich/Fin Rot risk)` });
  } else if (avgTemperature >= 24 && avgTemperature <= 30) {
    alerts.push({ severity: 'optimal', parameter: 'Temperature', message: `Average ${avgTemperature.toFixed(1)}°C - Within optimal range` });
  } else if (avgTemperature > 30 && avgTemperature <= 32) {
    alerts.push({ severity: 'warning', parameter: 'Temperature', message: `Average ${avgTemperature.toFixed(1)}°C - Warm stress (Columnaris/Oxygen shortage)` });
  } else if (avgTemperature > 32 && avgTemperature <= 35) {
    alerts.push({ severity: 'critical', parameter: 'Temperature', message: `Average ${avgTemperature.toFixed(1)}°C - High temperature stress` });
  } else if (avgTemperature > 35) {
    alerts.push({ severity: 'critical', parameter: 'Temperature', message: `Average ${avgTemperature.toFixed(1)}°C - Critical heat stress (Organ failure risk)` });
  }

  // --- Dissolved Oxygen Analysis (g/ml or mg/L) ---
  if (doMin < 4) {
    alerts.push({ severity: 'critical', parameter: 'Dissolved Oxygen', message: `Min DO ${doMin.toFixed(3)} detected - Severe hypoxia risk` });
  } else if (avgDO < 5) {
    alerts.push({ severity: 'warning', parameter: 'Dissolved Oxygen', message: `Average DO ${avgDO.toFixed(3)} - Low oxygen stress` });
  } else if (avgDO < 6) {
    alerts.push({ severity: 'warning', parameter: 'Dissolved Oxygen', message: `Average DO ${avgDO.toFixed(3)} - Suboptimal oxygen` });
  } else if (avgDO > 6) {
    alerts.push({ severity: 'optimal', parameter: 'Dissolved Oxygen', message: `Average DO ${avgDO.toFixed(3)} - Optimal oxygen levels` });
  }

  // --- Ammonia Analysis (g/ml or ppm) ---
  if (avgAmmonia > 0) {
    if (avgAmmonia <= 0.05) {
      alerts.push({ severity: avgAmmonia <= 0.02 ? 'optimal' : 'warning', parameter: 'Ammonia', message: `Average ammonia ${avgAmmonia.toFixed(4)} - ${avgAmmonia <= 0.02 ? 'Safe levels' : 'Early stress'}` });
    } else if (avgAmmonia <= 0.2) {
      alerts.push({ severity: 'warning', parameter: 'Ammonia', message: `Average ammonia ${avgAmmonia.toFixed(4)} - Moderate toxicity (Fin Rot risk)` });
    } else {
      alerts.push({ severity: 'critical', parameter: 'Ammonia', message: `Average ammonia ${avgAmmonia.toFixed(4)} - High toxicity risk` });
    }
  }

  // --- Nitrate Analysis (g/ml) ---
  if (avgNitrate > 0) {
    if (avgNitrate <= 10) {
      alerts.push({ severity: 'optimal', parameter: 'Nitrate', message: `Average nitrate ${avgNitrate.toFixed(3)} - Safe levels` });
    } else if (avgNitrate <= 40) {
      alerts.push({ severity: 'warning', parameter: 'Nitrate', message: `Average nitrate ${avgNitrate.toFixed(3)} - Mild to moderate stress` });
    } else {
      alerts.push({ severity: 'critical', parameter: 'Nitrate', message: `Average nitrate ${avgNitrate.toFixed(3)} - Dangerous levels` });
    }
  }

  // Create graph data for charts
  const graphData = data.map((record, index) => ({
    index: index + 1,
    temperature: record.temperature,
    dissolvedOxygen: record.dissolvedOxygen,
    ammonia: record.ammonia || 0,
    nitrate: record.nitrate || 0,
    fishLength: record.fishLength || 0,
    timestamp: record.timestamp ? new Date(record.timestamp).toLocaleDateString() : ''
  }));

  return {
    avgTemperature: Math.round(avgTemperature * 100) / 100,
    avgDO: Math.round(avgDO * 10000) / 10000,
    avgAmmonia: Math.round(avgAmmonia * 10000) / 10000,
    avgNitrate: Math.round(avgNitrate * 10000) / 10000,
    avgFishLength: Math.round(avgFishLength * 100) / 100,
    minMax: {
      temperature: { min: Math.round(tempMin * 100) / 100, max: Math.round(tempMax * 100) / 100 },
      dissolvedOxygen: { min: Math.round(doMin * 10000) / 10000, max: Math.round(doMax * 10000) / 10000 }
    },
    condition,
    diseases,
    totalReadings,
    alerts,
    graphData,
    timestamp: new Date().toISOString()
  };
};

// Upload and analyze water data
router.post('/water-data', authenticateToken, upload.single('file'), async (req: AuthRequest, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const csvContent = req.file.buffer.toString('utf-8');
    const parsedData = parseCSVData(csvContent);
    
    if (parsedData.length === 0) {
      return res.status(400).json({ message: 'No valid data found in file' });
    }

    const analysis = analyzeWaterData(parsedData);

    const waterData = new WaterData({
      userId: req.userId,
      filename: req.file.originalname,
      data: parsedData,
      analysis
    });

    await waterData.save();

    res.json({
      message: 'File uploaded and analyzed successfully',
      analysis,
      dataId: waterData._id
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// Get user's uploaded data
router.get('/history', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const waterData = await WaterData.find({ userId: req.userId })
      .select('filename uploadDate analysis')
      .sort({ uploadDate: -1 });

    res.json(waterData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

export default router;