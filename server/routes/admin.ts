import express from 'express';
import Farm from '../models/Farm';
import User from '../models/User';
import WaterData from '../models/WaterData';

const router = express.Router();

// Farm routes
router.post('/farms', async (req, res) => {
  try {
    const farm = new Farm(req.body);
    await farm.save();
    res.json(farm);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/farms', async (req, res) => {
  try {
    const farms = await Farm.find();
    res.json(farms);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/farms/:id', async (req, res) => {
  try {
    const farm = await Farm.findById(req.params.id);
    if (!farm) return res.status(404).json({ message: 'Farm not found' });
    res.json(farm);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// User routes
router.post('/users', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json(user);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/users/:farmId', async (req, res) => {
  try {
    const users = await User.find({ farmId: req.params.farmId });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Alias route for farm-users
router.get('/farm-users/:farmId', async (req, res) => {
  try {
    const users = await User.find({ farmId: req.params.farmId });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/all-users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;