import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { predictFishGrowth, trainModel } from '../ml/fishGrowthModel';

const router = express.Router();

// Predict fish growth based on water quality
router.post('/predict-growth', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { temperature, dissolvedOxygen, ph, ammonia, fishAge, currentWeight } = req.body;

    if (!temperature || !dissolvedOxygen || !ph || !ammonia || !fishAge || !currentWeight) {
      return res.status(400).json({ message: 'All parameters are required' });
    }

    const prediction = await predictFishGrowth({
      temperature,
      dissolvedOxygen,
      ph,
      ammonia,
      fishAge,
      currentWeight
    });

    res.json({
      prediction,
      recommendations: generateRecommendations(prediction, { temperature, dissolvedOxygen, ph, ammonia })
    });
  } catch (error) {
    res.status(500).json({ message: 'Prediction error', error });
  }
});

// Get optimal water conditions
router.get('/optimal-conditions', authenticateToken, (req: AuthRequest, res) => {
  const optimalConditions = {
    temperature: { min: 24, max: 28, optimal: 26 },
    dissolvedOxygen: { min: 6, max: 9, optimal: 7.5 },
    ph: { min: 6.5, max: 8.5, optimal: 7.5 },
    ammonia: { min: 0, max: 0.02, optimal: 0.01 }
  };

  res.json(optimalConditions);
});

// Generate feeding recommendations
router.post('/feeding-recommendations', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { fishWeight, fishCount, temperature, growthRate } = req.body;

    const feedingRate = calculateFeedingRate(fishWeight, temperature, growthRate);
    const dailyFeed = (fishWeight * fishCount * feedingRate) / 100;

    res.json({
      dailyFeedAmount: Math.round(dailyFeed * 100) / 100,
      feedingFrequency: temperature > 25 ? 3 : 2,
      feedingTimes: temperature > 25 ? ['08:00', '13:00', '18:00'] : ['09:00', '17:00'],
      recommendations: [
        'Monitor fish behavior during feeding',
        'Adjust feeding based on water temperature',
        'Remove uneaten feed after 30 minutes'
      ]
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

// Helper functions
const generateRecommendations = (prediction: any, waterParams: any) => {
  const recommendations = [];

  if (waterParams.temperature < 24) {
    recommendations.push('Increase water temperature to 24-28°C for optimal growth');
  } else if (waterParams.temperature > 28) {
    recommendations.push('Reduce water temperature to prevent stress');
  }

  if (waterParams.dissolvedOxygen < 6) {
    recommendations.push('Increase aeration to improve dissolved oxygen levels');
  }

  if (waterParams.ph < 6.5 || waterParams.ph > 8.5) {
    recommendations.push('Adjust pH to 6.5-8.5 range for optimal fish health');
  }

  if (waterParams.ammonia > 0.02) {
    recommendations.push('Reduce ammonia levels through water changes or biological filtration');
  }

  return recommendations;
};

const calculateFeedingRate = (fishWeight: number, temperature: number, growthRate: number) => {
  let baseRate = 3; // 3% of body weight per day
  
  if (temperature > 26) baseRate += 0.5;
  if (temperature < 24) baseRate -= 0.5;
  
  if (growthRate > 1.2) baseRate += 0.3;
  if (growthRate < 0.8) baseRate -= 0.3;

  return Math.max(1.5, Math.min(5, baseRate));
};

export default router;