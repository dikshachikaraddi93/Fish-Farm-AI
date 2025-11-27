import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'fishfarm_secret_key';

// MongoDB connection
const MONGODB_URI = 'mongodb+srv://nithinsagar777:Nithin.1234567%40@cluster0.js2gnln.mongodb.net/fishfarm';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// User Schema
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  username: { type: String },
  name: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

// Farm Schema
const FarmSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  numberOfPonds: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Farm = mongoose.model('Farm', FarmSchema);

// Farm User Schema
const FarmUserSchema = new mongoose.Schema({
  farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true },
  username: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});

const FarmUser = mongoose.model('FarmUser', FarmUserSchema);

// Fish Growth Data Schema
const FishGrowthSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'FarmUser', required: true },
  recordDate: { type: Date, default: Date.now },
  pondId: String,
  fishCount: Number,
  averageWeight: Number,
  sampleSize: Number,
  survivalRate: Number,
  mortalityCount: Number,
  feedAmount: Number,
  feedBrand: String,
  proteinPercentage: Number,
  feedingTimes: Number,
  morningTemp: Number,
  afternoonTemp: Number,
  dissolvedOxygen: Number,
  ph: Number,
  ammonia: Number,
  nitrite: Number,
  nitrate: Number,
  transparency: Number,
  salinity: Number,
  airTemp: Number,
 
  sunshine: Number,
  notes: String
});

const FishGrowth = mongoose.model('FishGrowth', FishGrowthSchema);

// Market Listing Schema
const MarketListingSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['pond', 'fish'], required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  location: { type: String, required: true },
  contactNumber: { type: String, required: true },
  images: [String],
  pondDetails: {
    area: Number,
    depth: Number,
    pondType: String,
    waterSource: String,
    age: Number
  },
  fishDetails: {
    species: String,
    quantity: Number,
    averageWeight: Number,
    age: Number,
    healthStatus: String,
    feedType: String
  },
  status: { type: String, enum: ['active', 'sold', 'inactive'], default: 'active' },
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const MarketListing = mongoose.model('MarketListing', MarketListingSchema);

// Order Schema
const OrderSchema = new mongoose.Schema({
  buyerId: { type: String, required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'MarketListing', required: true },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  buyerDetails: {
    name: String,
    email: String,
    phone: String,
    address: String
  },
  paymentStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  orderStatus: { type: String, enum: ['placed', 'confirmed', 'shipped', 'delivered'], default: 'confirmed' },
  transactionId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', OrderSchema);

// Water Data Schema
const WaterDataSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename: String,
  uploadDate: { type: Date, default: Date.now },
  analysis: {
    avgTemperature: Number,
    avgDO: Number,
    avgPH: Number,
    avgAmmonia: Number,
    totalReadings: Number,
    alerts: [{ severity: String, message: String }]
  }
});

const WaterData = mongoose.model('WaterData', WaterDataSchema);

// Middleware
app.use(cors());
app.use(express.json());

// Multer setup for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.userId = decoded.userId;
    next();
  });
};

// Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, username, name } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = new User({ 
      email, 
      password: hashedPassword,
      username: username || email.split('@')[0],
      name: name || 'User'
    });
    await user.save();

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user._id, email: user.email, username: user.username, name: user.name }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if this is a token validation request
    const authHeader = req.headers['authorization'];
    if (authHeader && !email && !password) {
      const token = authHeader.split(' ')[1] || authHeader;
      
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.userId, { password: 0 });
        
        if (!user) {
          return res.status(401).json({ message: 'User not found' });
        }
        
        return res.json({
          message: 'Token valid',
          user: { id: user._id, email: user.email, username: user.username, name: user.name }
        });
      } catch (tokenError) {
        return res.status(401).json({ message: 'Invalid or expired token' });
      }
    }
    
    // Regular login
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });
    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, email: user.email, username: user.username, name: user.name }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Admin Routes
app.get('/api/admin/farm-users', async (req, res) => {
  try {
    let farmUsers = await FarmUser.find({})
      .populate('farmId', 'name location')
      .sort({ createdAt: -1 });
    
    // If no farm users exist, create sample data
    if (farmUsers.length === 0) {
      let farms = await Farm.find({});
      
      // Create farms if none exist
      if (farms.length === 0) {
        const sampleFarms = [
          { name: 'Green Valley Farm', location: 'Karnataka, India', numberOfPonds: 5 },
          { name: 'Blue Ocean Farm', location: 'Tamil Nadu, India', numberOfPonds: 8 }
        ];
        farms = await Farm.insertMany(sampleFarms);
      }
      
      // Create sample users
      const sampleUsers = [
        {
          farmId: farms[0]._id,
          username: 'farmer1',
          name: 'John Doe',
          email: 'john@example.com',
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        },
        {
          farmId: farms[0]._id,
          username: 'farmer2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          startDate: new Date('2024-02-01'),
          endDate: new Date('2024-12-31')
        }
      ];
      
      await FarmUser.insertMany(sampleUsers);
      farmUsers = await FarmUser.find({})
        .populate('farmId', 'name location')
        .sort({ createdAt: -1 });
    }
    
    res.json(farmUsers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching farm users', error: error.message });
  }
});
 

app.get('/api/admin/farm-users/:id', async (req, res) => {
  try {
    const farmUser = await FarmUser.findById(req.params.id).populate('farmId', 'name location');
    if (!farmUser) {
      return res.status(404).json({ message: 'Farm user not found' });
    }
    
    // Get real fish data from database
    const fishData = await FishGrowth.find({ userId: req.params.id }).sort({ recordDate: -1 });
    
    // ML Analysis with precise disease detection
    let mlAnalysis = null;
    if (fishData.length > 0) {
      const latestData = fishData[0];
      const ph = latestData.ph || 7;
      const temp = latestData.morningTemp || 25;
      const oxygen = latestData.dissolvedOxygen || 5;
      const ammonia = latestData.ammonia || 0;
      const nitrate = latestData.nitrate || 0;
      
      let diseases = [];
      let condition = 'Best';
      
      // Ammonia-based diseases
      if (ammonia >= 1) {
        diseases.push('Gill Irritation');
           condition = 'Risky';
     
      }
      else if (ammonia >=0.05){
        diseases.push('Gill Irritation');
    
             condition = 'Poor';
      }
      
      else if (ammonia <=0.05){

    
             condition = 'Excellent and Healthy';
      }
      
      // Temperature-based diseases
      if (temp > 35) {
        diseases.push('Organ Failure Risk');
        condition = 'Critical';
      } else if (temp >= 32) {
        diseases.push('Columnaris, Gill Disease');
        condition = 'Poor';
      } else if (temp >= 30) {
        diseases.push('Columnaris Risk');
        condition = 'Poor';
      } else if (temp >= 28) {
        condition = 'Excellent & Healthy';
      }
      
      // pH-based diseases
      if (ph > 10) {
        diseases.push('Organ Failure');
        condition = 'Critical';
      } else if (ph >= 9) {
        diseases.push('Alkalosis, Gill Burns');
        condition = 'Poor';
      } else if (ph > 8.5) {
        diseases.push('Increased Ammonia Toxicity');
        condition = 'Poor';
      } else if (ph < 5.5) {
        diseases.push('Acidosis, Gill Damage');
        condition = 'Critical';
      } else if (ph < 6) {
        diseases.push('Fin Rot, Fungal Infections');
        condition = 'Poor';
      } else if (ph < 6.5) {
        diseases.push('Reduced Immunity');
        condition = 'Poor';
      }
      
      // Nitrate-based diseases
      if (nitrate >= 80) {
        diseases.push('Reproductive Failure');
        condition = 'Poor';
      } else if (nitrate >= 40) {
        diseases.push('Swim Bladder Issues, Dropsy');
        condition = 'Poor';
      } else if (nitrate >= 20) {
        diseases.push('Dropsy, Fin Rot');
        condition = 'Poor';
      }
      
      mlAnalysis = {
        condition: condition,
        diseases: diseases.length > 0 ? diseases : ['No diseases detected'],
        parameters: { ph, temperature: temp, oxygen, ammonia, nitrate },
        recommendations: diseases.length > 0 ? 
          ['Immediate water change', 'Check filtration', 'Monitor closely'] : 
          ['Maintain current conditions']
      };
    }
    
    res.json({ farmUser, fishData, mlAnalysis });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching farm user', error: error.message });
  }
});

// Save fish data endpoint
app.post('/api/farmer/fish-data', async (req, res) => {
  try {
    const fishData = new FishGrowth(req.body);
    await fishData.save();
    res.status(201).json({ message: 'Fish data saved successfully', data: fishData });
  } catch (error) {
    res.status(500).json({ message: 'Error saving fish data', error: error.message });
  }
});

app.get('/api/admin/farms', async (req, res) => {
  try {
    const farms = await Farm.find({})
      .sort({ createdAt: -1 });
    res.json(farms);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching farms', error: error.message });
  }
});

app.get('/api/admin/users/:farmId', async (req, res) => {
  try {
    let users = await FarmUser.find({ farmId: req.params.farmId });
    
    // If no users found, create sample users for the farm
    if (users.length === 0) {
      const sampleUsers = [
        {
          farmId: req.params.farmId,
          username: 'farmer1',
          name: 'John Doe',
          email: 'john@example.com',
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        },
        {
          farmId: req.params.farmId,
          username: 'farmer2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          startDate: new Date('2024-02-01'),
          endDate: new Date('2024-12-31')
        }
      ];
      
      await FarmUser.insertMany(sampleUsers);
      users = await FarmUser.find({ farmId: req.params.farmId });
    }
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

app.post('/api/admin/farms', async (req, res) => {
  try {
    const { name, location, numberOfPonds } = req.body;
    
    const farm = new Farm({
      name,
      location,
      numberOfPonds
    });
    
    await farm.save();
    res.status(201).json({ message: 'Farm created successfully', farm });
  } catch (error) {
    res.status(500).json({ message: 'Error creating farm', error: error.message });
  }
});

app.post('/api/admin/farm-users', async (req, res) => {
  try {
    const { farmId, username, name, email, startDate, endDate } = req.body;
    
    const farmUser = new FarmUser({
      farmId,
      username,
      name,
      email,
      startDate,
      endDate
    });
    
    await farmUser.save();
    res.status(201).json({ message: 'Farm user created successfully', farmUser });
  } catch (error) {
    res.status(500).json({ message: 'Error creating farm user', error: error.message });
  }
});

app.post('/api/admin/users', async (req, res) => {
  try {
    const { farmId, username, name, email, startDate, endDate } = req.body;
    
    const farmUser = new FarmUser({
      farmId,
      username,
      name,
      email,
      startDate,
      endDate
    });
    
    await farmUser.save();
    res.status(201).json({ message: 'User registered successfully', user: farmUser });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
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
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Market Routes
app.get('/api/market/listings', async (req, res) => {
  try {
    let listings = await MarketListing.find({ status: 'active' })
      .populate('sellerId', 'email')
      .sort({ createdAt: -1 });
    
    // If no listings exist, create sample data
    if (listings.length === 0) {
      const sampleListings = [
        {
          sellerId: '507f1f77bcf86cd799439011',
          type: 'pond',
          title: 'Large Concrete Pond for Sale',
          description: 'Well-maintained concrete pond with excellent water circulation system. Perfect for fish farming.',
          price: 150000,
          location: 'Bangalore, Karnataka',
          contactNumber: '+91 9876543210',
          images: [],
          pondDetails: {
            area: 500,
            depth: 3,
            pondType: 'concrete',
            waterSource: 'Borewell',
            age: 2
          },
          views: 45
        },
        {
          sellerId: '507f1f77bcf86cd799439011',
          type: 'fish',
          title: 'Premium Tilapia Fish Stock',
          description: 'Healthy tilapia fish ready for harvest. Well-fed and disease-free stock.',
          price: 25000,
          location: 'Chennai, Tamil Nadu',
          contactNumber: '+91 9876543211',
          images: [],
          fishDetails: {
            species: 'Tilapia',
            quantity: 1000,
            averageWeight: 250,
            age: 12,
            healthStatus: 'Excellent',
            feedType: 'Premium Pellets'
          },
          views: 32
        },
        {
          sellerId: '507f1f77bcf86cd799439011',
          type: 'pond',
          title: 'Earthen Pond with Natural Ecosystem',
          description: 'Traditional earthen pond with established natural ecosystem. Great for organic fish farming.',
          price: 80000,
          location: 'Hyderabad, Telangana',
          contactNumber: '+91 9876543212',
          images: [],
          pondDetails: {
            area: 800,
            depth: 2.5,
            pondType: 'earthen',
            waterSource: 'Canal',
            age: 5
          },
          views: 28
        },
        {
          sellerId: '507f1f77bcf86cd799439011',
          type: 'fish',
          title: 'Fresh Catfish Fingerlings',
          description: 'High-quality catfish fingerlings from certified hatchery. Fast-growing variety.',
          price: 15000,
          location: 'Kochi, Kerala',
          contactNumber: '+91 9876543213',
          images: [],
          fishDetails: {
            species: 'Catfish',
            quantity: 2000,
            averageWeight: 50,
            age: 4,
            healthStatus: 'Very Good',
            feedType: 'Natural Feed'
          },
          views: 67
        }
      ];
      
      await MarketListing.insertMany(sampleListings);
      listings = await MarketListing.find({ status: 'active' })
        .populate('sellerId', 'email')
        .sort({ createdAt: -1 });
    }
    
    res.json({ listings });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching listings', error: error.message });
  }
});

app.post('/api/market/listings', upload.array('images', 5), async (req, res) => {
  try {
    const { type, title, description, price, location, contactNumber, pondDetails, fishDetails } = req.body;
    
    // Handle image uploads (convert to base64 for demo)
    const images = req.files ? req.files.map(file => 
      `data:${file.mimetype};base64,${file.buffer.toString('base64')}`
    ) : [];
    
    const listing = new MarketListing({
      sellerId: '507f1f77bcf86cd799439011', // Mock seller ID
      type,
      title,
      description,
      price: parseFloat(price),
      location,
      contactNumber,
      images,
      pondDetails: type === 'pond' && pondDetails ? JSON.parse(pondDetails) : undefined,
      fishDetails: type === 'fish' && fishDetails ? JSON.parse(fishDetails) : undefined
    });
    
    await listing.save();
    res.status(201).json({ message: 'Listing created successfully', listing });
  } catch (error) {
    console.error('Listing creation error:', error);
    res.status(500).json({ message: 'Error creating listing', error: error.message });
  }
});

app.get('/api/market/orders', async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('listingId')
      .populate('sellerId', 'email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
});

app.post('/api/market/orders', async (req, res) => {
  try {
    const { listingId, paymentMethod, buyerDetails } = req.body;
    
    const listing = await MarketListing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    
    const order = new Order({
      buyerId: '507f1f77bcf86cd799439012',
      sellerId: listing.sellerId,
      listingId,
      amount: listing.price,
      paymentMethod,
      buyerDetails,
      paymentStatus: 'completed',
      orderStatus: 'confirmed',
      transactionId: `TXN_${Date.now()}`
    });
    
    await order.save();
    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (error) {
    res.status(500).json({ message: 'Error placing order', error: error.message });
  }
});

// Water data upload route
app.post('/api/upload/water-data', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const csvContent = req.file.buffer.toString('utf-8');
    const lines = csvContent.split('\n');
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = lines[i].split(',');
        if (values.length >= 4) {
          data.push({
            temperature: parseFloat(values[1]) || 25,
            dissolvedOxygen: parseFloat(values[2]) || 7,
            ph: parseFloat(values[3]) || 7.5,
            ammonia: parseFloat(values[4]) || 0.02
          });
        }
      }
    }

    const totalReadings = data.length;
    const avgTemperature = data.reduce((sum, d) => sum + d.temperature, 0) / totalReadings;
    const avgDO = data.reduce((sum, d) => sum + d.dissolvedOxygen, 0) / totalReadings;
    const avgPH = data.reduce((sum, d) => sum + d.ph, 0) / totalReadings;
    const avgAmmonia = data.reduce((sum, d) => sum + d.ammonia, 0) / totalReadings;

    const alerts = [];
    if (avgPH > 8.5) alerts.push({ severity: 'warning', message: 'pH levels are high' });
    else if (avgPH < 6.5) alerts.push({ severity: 'warning', message: 'pH levels are low' });
    else alerts.push({ severity: 'optimal', message: 'pH levels are optimal' });

    if (avgDO < 5) alerts.push({ severity: 'critical', message: 'Dissolved oxygen is critically low' });
    else alerts.push({ severity: 'optimal', message: 'Dissolved oxygen levels are good' });

    const analysis = {
      avgTemperature: Math.round(avgTemperature * 10) / 10,
      avgDO: Math.round(avgDO * 10) / 10,
      avgPH: Math.round(avgPH * 10) / 10,
      avgAmmonia: Math.round(avgAmmonia * 1000) / 1000,
      totalReadings,
      alerts
    };

    const waterData = new WaterData({
      userId: req.userId,
      filename: req.file.originalname,
      analysis
    });

    await waterData.save();

    res.json({
      message: 'File uploaded and analyzed successfully',
      analysis
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'Fish Farm AI Backend API' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});