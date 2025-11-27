interface WaterQualityParams {
  temperature: number;        // in °C
  ammonia: number;           // in mg/L
  nitrite: number;           // in mg/L
  nitrate: number;           // in mg/L
  dissolvedOxygen: number;   // in mg/L
  ph: number;                // pH scale (0-14)
  temperatureUnit?: 'C' | 'F';
}

interface WaterQualityResult {
  status: 'optimal' | 'warning' | 'critical';
  message: string;
  parameters: {
    temperature: {
      value: number;
      status: 'optimal' | 'high' | 'low';
      message: string;
    };
    ammonia: {
      value: number;
      status: 'optimal' | 'high' | 'critical';
      message: string;
    };
    nitrite: {
      value: number;
      status: 'optimal' | 'high' | 'critical';
      message: string;
    };
    nitrate: {
      value: number;
      status: 'optimal' | 'high' | 'critical';
      message: string;
    };
    dissolvedOxygen: {
      value: number;
      status: 'optimal' | 'low' | 'critical';
      message: string;
    };
    ph: {
      value: number;
      status: 'optimal' | 'high' | 'low';
      message: string;
    };
  };
  potentialDiseases: {
    name: string;
    cause: string;
    symptoms: string[];
    treatment: string;
    prevention: string;
  }[];
  recommendations: string[];
}

// Reference ranges for tropical fish (adjust as needed)
const REFERENCE_RANGES = {
  temperature: { min: 24, max: 30, unit: '°C' }, // Tropical fish range
  ammonia: { critical: 0.5, warning: 0.1, unit: 'mg/L' },
  nitrite: { critical: 0.5, warning: 0.1, unit: 'mg/L' },
  nitrate: { critical: 50, warning: 20, unit: 'mg/L' },
  dissolvedOxygen: { min: 5, optimal: 7, unit: 'mg/L' },
  ph: { min: 6.5, max: 8.5, optimalMin: 6.8, optimalMax: 7.8, unit: '' }
};

export const analyzeWaterQuality = (params: WaterQualityParams): WaterQualityResult => {
  const { temperature, ammonia, nitrite, nitrate, dissolvedOxygen, ph } = params;
  const issues: string[] = [];
  const recommendations: string[] = [];
  const potentialDiseases: WaterQualityResult['potentialDiseases'] = [];

  // Temperature analysis
  const tempStatus = 
    temperature < REFERENCE_RANGES.temperature.min ? 'low' :
    temperature > REFERENCE_RANGES.temperature.max ? 'high' : 'optimal';
  
  // Ammonia analysis
  const ammoniaStatus = 
    ammonia >= REFERENCE_RANGES.ammonia.critical ? 'critical' :
    ammonia >= REFERENCE_RANGES.ammonia.warning ? 'high' : 'optimal';
  
  // Nitrite analysis
  const nitriteStatus = 
    nitrite >= REFERENCE_RANGES.nitrite.critical ? 'critical' :
    nitrite >= REFERENCE_RANGES.nitrite.warning ? 'high' : 'optimal';
  
  // Nitrate analysis
  const nitrateStatus = 
    nitrate >= REFERENCE_RANGES.nitrate.critical ? 'critical' :
    nitrate >= REFERENCE_RANGES.nitrate.warning ? 'high' : 'optimal';
  
  // Dissolved Oxygen analysis
  const doStatus = 
    dissolvedOxygen < REFERENCE_RANGES.dissolvedOxygen.min ? 'critical' :
    dissolvedOxygen < REFERENCE_RANGES.dissolvedOxygen.optimal ? 'low' : 'optimal';
  
  // pH analysis
  const phStatus = 
    ph < REFERENCE_RANGES.ph.optimalMin ? 'low' :
    ph > REFERENCE_RANGES.ph.optimalMax ? 'high' : 'optimal';

  // Check for potential diseases based on water parameters
  if (ammoniaStatus === 'critical' || nitriteStatus === 'critical') {
    potentialDiseases.push({
      name: 'Ammonia/Nitrite Poisoning',
      cause: 'High levels of ammonia or nitrite in the water',
      symptoms: ['Gasping at surface', 'Red or inflamed gills', 'Lethargy', 'Loss of appetite'],
      treatment: 'Immediate water change (50-70%), reduce feeding, add ammonia/nitrite neutralizer',
      prevention: 'Regular water testing, proper cycling of new tanks, avoid overfeeding'
    });
  }

  if (temperature < REFERENCE_RANGES.temperature.min || temperature > REFERENCE_RANGES.temperature.max) {
    potentialDiseases.push({
      name: 'Temperature Stress',
      cause: 'Water temperature outside optimal range',
      symptoms: ['Lethargy', 'Rapid gill movement', 'Loss of color', 'Reduced appetite'],
      treatment: 'Gradually adjust temperature to optimal range, ensure proper aeration',
      prevention: 'Use reliable aquarium heater and thermometer, monitor regularly'
    });
  }

  if (doStatus === 'critical') {
    potentialDiseases.push({
      name: 'Hypoxia',
      cause: 'Insufficient oxygen in water',
      symptoms: ['Gasping at surface', 'Rapid gill movement', 'Lethargy', 'Loss of appetite'],
      treatment: 'Increase aeration, perform water change, reduce stocking density',
      prevention: 'Proper aeration, avoid overstocking, maintain good water flow'
    });
  }

  // Generate recommendations
  if (ammoniaStatus !== 'optimal') {
    recommendations.push(`Ammonia level is ${ammoniaStatus}. Perform water change and check filtration.`);
  }
  if (nitriteStatus !== 'optimal') {
    recommendations.push(`Nitrite level is ${nitriteStatus}. Increase aeration and perform water change.`);
  }
  if (nitrateStatus === 'high') {
    recommendations.push('Nitrate level is high. Consider water change and check for overfeeding.');
  }
  if (doStatus !== 'optimal') {
    recommendations.push('Oxygen level is low. Increase aeration and surface agitation.');
  }
  if (phStatus !== 'optimal') {
    recommendations.push(`pH level is ${phStatus}er than optimal. Check source water and consider buffering.`);
  }
  if (tempStatus !== 'optimal') {
    recommendations.push(`Temperature is ${tempStatus}er than optimal. Adjust heater or cooling as needed.`);
  }

  // If no specific issues, provide positive feedback
  if (recommendations.length === 0) {
    recommendations.push('Water parameters are within optimal ranges. Maintain current practices.');
  }

  // Determine overall status
  const hasCriticalIssue = [ammoniaStatus, nitriteStatus, nitrateStatus, doStatus].includes('critical');
  const hasWarning = [
    ammoniaStatus, 
    nitriteStatus, 
    nitrateStatus, 
    doStatus,
    tempStatus,
    phStatus
  ].some(status => status === 'high' || status === 'low');

  const overallStatus = hasCriticalIssue ? 'critical' : hasWarning ? 'warning' : 'optimal';

  return {
    status: overallStatus,
    message: overallStatus === 'optimal' 
      ? 'Water quality is good' 
      : overallStatus === 'warning' 
        ? 'Water quality needs attention' 
        : 'Immediate action required',
    parameters: {
      temperature: {
        value: temperature,
        status: tempStatus,
        message: tempStatus === 'optimal' 
          ? 'Temperature is within optimal range' 
          : `Temperature is too ${tempStatus} (optimal: ${REFERENCE_RANGES.temperature.min}-${REFERENCE_RANGES.temperature.max}°C)`
      },
      ammonia: {
        value: ammonia,
        status: ammoniaStatus,
        message: ammoniaStatus === 'optimal' 
          ? 'Ammonia level is safe' 
          : `Ammonia level is too high (critical above ${REFERENCE_RANGES.ammonia.critical} mg/L)`
      },
      nitrite: {
        value: nitrite,
        status: nitriteStatus,
        message: nitriteStatus === 'optimal' 
          ? 'Nitrite level is safe' 
          : `Nitrite level is too high (critical above ${REFERENCE_RANGES.nitrite.critical} mg/L)`
      },
      nitrate: {
        value: nitrate,
        status: nitrateStatus,
        message: nitrateStatus === 'optimal' 
          ? 'Nitrate level is acceptable' 
          : `Nitrate level is high (concern above ${REFERENCE_RANGES.nitrate.critical} mg/L)`
      },
      dissolvedOxygen: {
        value: dissolvedOxygen,
        status: doStatus,
        message: doStatus === 'optimal' 
          ? 'Oxygen level is good' 
          : `Oxygen level is too low (optimal > ${REFERENCE_RANGES.dissolvedOxygen.optimal} mg/L)`
      },
      ph: {
        value: ph,
        status: phStatus,
        message: phStatus === 'optimal' 
          ? 'pH is within optimal range' 
          : `pH is too ${phStatus} (optimal: ${REFERENCE_RANGES.ph.optimalMin}-${REFERENCE_RANGES.ph.optimalMax})`
      }
    },
    potentialDiseases,
    recommendations
  };
};

// Helper function to convert temperature between Celsius and Fahrenheit
const convertTemperature = (value: number, from: 'C' | 'F', to: 'C' | 'F'): number => {
  if (from === to) return value;
  if (from === 'C' && to === 'F') return (value * 9/5) + 32;
  return (value - 32) * 5/9; // F to C
};
