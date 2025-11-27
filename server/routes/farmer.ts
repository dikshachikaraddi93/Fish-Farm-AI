import express from 'express';
import FishData from '../models/FishData';

const router = express.Router();

router.post('/fish-data', async (req, res) => {
  try {
    const fishData = new FishData(req.body);
    await fishData.save();
    res.json(fishData);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/fish-data/:userId', async (req, res) => {
  try {
    const fishData = await FishData.find({ userId: req.params.userId }).sort({ recordDate: -1 });
    res.json(fishData);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;