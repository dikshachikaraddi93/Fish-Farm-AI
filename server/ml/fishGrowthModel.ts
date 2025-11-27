// Simplified ML model for fish growth prediction
// In production, you would use actual XGBoost or TensorFlow.js

interface WaterQualityParams {
  temperature: number;
  dissolvedOxygen: number;
  ph: number;
  ammonia: number;
  fishAge: number;
  currentWeight: number;
}

interface GrowthPrediction {
  predictedWeight: number;
  growthRate: number;
  confidenceScore: number;
  timeframe: string;
}

// Simplified linear regression model coefficients (trained on synthetic data)
const MODEL_COEFFICIENTS = {
  temperature: 0.15,
  dissolvedOxygen: 0.12,
  ph: 0.08,
  ammonia: -0.25,
  fishAge: 0.05,
  currentWeight: 1.02,
  intercept: -2.5
};

export const predictFishGrowth = async (params: WaterQualityParams): Promise<GrowthPrediction> => {
  const {
    temperature,
    dissolvedOxygen,
    ph,
    ammonia,
    fishAge,
    currentWeight
  } = params;

  // Normalize parameters
  const normalizedTemp = (temperature - 26) / 4; // Optimal temp is 26°C
  const normalizedDO = (dissolvedOxygen - 7.5) / 2; // Optimal DO is 7.5 mg/L
  const normalizedPH = (ph - 7.5) / 1; // Optimal pH is 7.5
  const normalizedAmmonia = Math.max(0, 0.02 - ammonia) / 0.02; // Lower ammonia is better

  // Calculate growth multiplier based on water quality
  const growthMultiplier = 
    1 + 
    (normalizedTemp * MODEL_COEFFICIENTS.temperature) +
    (normalizedDO * MODEL_COEFFICIENTS.dissolvedOxygen) +
    (normalizedPH * MODEL_COEFFICIENTS.ph) +
    (normalizedAmmonia * Math.abs(MODEL_COEFFICIENTS.ammonia));

  // Base growth rate (weekly)
  const baseGrowthRate = fishAge < 12 ? 0.15 : fishAge < 24 ? 0.10 : 0.05;
  
  // Predicted growth rate
  const growthRate = Math.max(0.01, baseGrowthRate * growthMultiplier);
  
  // Predicted weight after 1 week
  const predictedWeight = currentWeight * (1 + growthRate);

  // Calculate confidence score based on water quality parameters
  const tempScore = Math.max(0, 1 - Math.abs(temperature - 26) / 10);
  const doScore = Math.max(0, 1 - Math.abs(dissolvedOxygen - 7.5) / 5);
  const phScore = Math.max(0, 1 - Math.abs(ph - 7.5) / 2);
  const ammoniaScore = Math.max(0, 1 - ammonia / 0.05);
  
  const confidenceScore = (tempScore + doScore + phScore + ammoniaScore) / 4;

  return {
    predictedWeight: Math.round(predictedWeight * 100) / 100,
    growthRate: Math.round(growthRate * 1000) / 10, // Convert to percentage
    confidenceScore: Math.round(confidenceScore * 100),
    timeframe: '1 week'
  };
};

export const trainModel = async (trainingData: any[]) => {
  // Placeholder for model training
  // In production, this would train an actual XGBoost model
  console.log('Training model with', trainingData.length, 'samples');
  return { status: 'Model trained successfully' };
};

// Advanced prediction with multiple timeframes
export const predictGrowthTimeline = async (params: WaterQualityParams) => {
  const predictions = [];
  let currentWeight = params.currentWeight;
  
  for (let week = 1; week <= 12; week++) {
    const weeklyPrediction = await predictFishGrowth({
      ...params,
      currentWeight
    });
    
    predictions.push({
      week,
      weight: weeklyPrediction.predictedWeight,
      growthRate: weeklyPrediction.growthRate
    });
    
    currentWeight = weeklyPrediction.predictedWeight;
  }
  
  return predictions;
};