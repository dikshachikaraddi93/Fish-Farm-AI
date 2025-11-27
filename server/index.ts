import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth';
import uploadRoutes from './routes/upload';
import mlRoutes from './routes/ml';
import adminRoutes from './routes/admin';
import farmerRoutes from './routes/farmer';

const app = express();
const PORT = process.env.PORT || 5000;

// MongoDB connection
const MONGODB_URI = 'mongodb+srv://nithinsagar777:Nithin.1234567%40@cluster0.js2gnln.mongodb.net/fishfarm';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/farmer', farmerRoutes);

// Farm users routes
app.get('/api/admin/farm-users', async (req, res) => {
  try {
    // Mock data for farm users
    const farmUsers = [
      {
        _id: '691ede72da8e05ca38351c50',
        username: 'farmer1',
        name: 'John Doe',
        email: 'john@example.com',
        farmId: { name: 'Green Valley Farm', location: 'Karnataka, India' },
        startDate: new Date('2024-01-01')
      }
    ];
    res.json(farmUsers);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/admin/farm-users/:id', async (req, res) => {
  try {
    // Mock data for individual farm user
    const farmUser = {
      _id: req.params.id,
      username: 'farmer1',
      name: 'John Doe',
      email: 'john@example.com',
      farmId: { name: 'Green Valley Farm', location: 'Karnataka, India' },
      startDate: new Date('2024-01-01')
    };
    
    const fishData = [
      {
        _id: '1',
        recordDate: new Date(),
        pondId: 'POND_001',
        fishCount: 1000,
        averageWeight: 150,
        morningTemp: 26,
        afternoonTemp: 28,
        survivalRate: 95,
        feedAmount: 25,
        ph: 7.2,
        dissolvedOxygen: 6.8
      }
    ];
    
    res.json({ farmUser, fishData });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/reports/farm-user/:id', async (req, res) => {
  try {
    const { confirm } = req.query;
    
    if (confirm !== 'true') {
      return res.json({
        confirmationRequired: true,
        downloadUrl: `/api/reports/farm-user/${req.params.id}?confirm=true`
      });
    }
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="user-report.pdf"`);
    res.send('Mock PDF content for user report');
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'Fish Farm AI Backend API' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});