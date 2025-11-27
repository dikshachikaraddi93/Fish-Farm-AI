import express from 'express';
import multer from 'multer';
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

// Parse CSV data
const parseCSVData = (csvContent: string) => {
  const lines = csvContent.split('\n');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim()) {
      const values = lines[i].split(',');
      const row: any = {};
      
      headers.forEach((header, index) => {
        const value = values[index]?.trim();
        if (header.includes('temp')) row.temperature = parseFloat(value);
        else if (header.includes('do') || header.includes('oxygen')) row.dissolvedOxygen = parseFloat(value);
        else if (header.includes('ph')) row.ph = parseFloat(value);
        else if (header.includes('ammonia')) row.ammonia = parseFloat(value);
        else if (header.includes('time') || header.includes('date')) row.timestamp = new Date(value);
      });
      
      if (row.temperature && row.dissolvedOxygen && row.ph && row.ammonia) {
        data.push(row);
      }
    }
  }
  
  return data;
};

// Analyze water data
const analyzeWaterData = (data: any[]) => {
  const totalReadings = data.length;
  const avgTemperature = data.reduce((sum, d) => sum + d.temperature, 0) / totalReadings;
  const avgDO = data.reduce((sum, d) => sum + d.dissolvedOxygen, 0) / totalReadings;
  const avgPH = data.reduce((sum, d) => sum + d.ph, 0) / totalReadings;
  const avgAmmonia = data.reduce((sum, d) => sum + d.ammonia, 0) / totalReadings;

  const alerts = [];
  
  if (avgPH > 8.5) alerts.push({ severity: 'warning', message: 'pH levels are high - may stress fish' });
  else if (avgPH < 6.5) alerts.push({ severity: 'warning', message: 'pH levels are low - may affect fish health' });
  else alerts.push({ severity: 'optimal', message: 'pH levels are within optimal range' });

  if (avgDO < 5) alerts.push({ severity: 'critical', message: 'Dissolved oxygen is critically low' });
  else if (avgDO < 6) alerts.push({ severity: 'warning', message: 'Dissolved oxygen is below optimal levels' });
  else alerts.push({ severity: 'optimal', message: 'Dissolved oxygen levels are good' });

  if (avgAmmonia > 0.05) alerts.push({ severity: 'critical', message: 'Ammonia levels are dangerously high' });
  else if (avgAmmonia > 0.02) alerts.push({ severity: 'warning', message: 'Ammonia levels are elevated' });
  else alerts.push({ severity: 'optimal', message: 'Ammonia levels are safe' });

  return {
    avgTemperature: Math.round(avgTemperature * 10) / 10,
    avgDO: Math.round(avgDO * 10) / 10,
    avgPH: Math.round(avgPH * 10) / 10,
    avgAmmonia: Math.round(avgAmmonia * 1000) / 1000,
    totalReadings,
    alerts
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