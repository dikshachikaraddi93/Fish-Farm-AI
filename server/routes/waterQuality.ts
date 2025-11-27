import { Router } from 'express';
import { analyzeWaterQuality } from '../ml/waterQualityAnalysis';
import { authenticateToken } from '../middleware/auth';
import User from '../models/User';

const router = Router();

// @route   POST api/water-quality/analyze
// @desc    Analyze water quality parameters
// @access  Private
router.post('/analyze', authenticateToken, async (req: any, res) => {
  try {
    const {
      temperature,
      ammonia,
      nitrite,
      nitrate,
      dissolvedOxygen,
      ph,
      temperatureUnit = 'C'
    } = req.body;

    // Validate required fields
    if (
      temperature === undefined ||
      ammonia === undefined ||
      nitrite === undefined ||
      nitrate === undefined ||
      dissolvedOxygen === undefined ||
      ph === undefined
    ) {
      return res.status(400).json({ msg: 'Please provide all required parameters' });
    }

    // Convert temperature to Celsius if needed
    let tempInC = temperature;
    if (temperatureUnit === 'F') {
      tempInC = (temperature - 32) * 5/9;
    }

    // Get user details
    const user = await User.findById(req.userId).select('name username email').lean();
    
    // Analyze water quality
    const analysis = analyzeWaterQuality({
      temperature: tempInC,
      ammonia: parseFloat(ammonia),
      nitrite: parseFloat(nitrite),
      nitrate: parseFloat(nitrate),
      dissolvedOxygen: parseFloat(dissolvedOxygen),
      ph: parseFloat(ph),
      temperatureUnit: 'C'
    });

    // Add user information to the response
    const response = {
      ...analysis,
      user: {
        name: user?.name || 'Farmer',
        username: user?.username,
        email: user?.email
      },
      analyzedAt: new Date().toISOString()
    };

    res.json(response);
  } catch (err) {
    console.error('Error analyzing water quality:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

export default router;
