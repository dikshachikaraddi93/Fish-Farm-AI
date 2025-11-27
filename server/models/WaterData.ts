import mongoose, { Document, Schema } from 'mongoose';

export interface IWaterData extends Document {
  userId: mongoose.Types.ObjectId;
  filename: string;
  uploadDate: Date;
  data: {
    timestamp: Date;
    temperature: number;
    dissolvedOxygen: number;
    ph: number;
    ammonia: number;
  }[];
  analysis: {
    avgTemperature: number;
    avgDO: number;
    avgPH: number;
    avgAmmonia: number;
    totalReadings: number;
    alerts: {
      severity: string;
      message: string;
    }[];
  };
}

const WaterDataSchema: Schema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  data: [{
    timestamp: Date,
    temperature: Number,
    dissolvedOxygen: Number,
    ph: Number,
    ammonia: Number
  }],
  analysis: {
    avgTemperature: Number,
    avgDO: Number,
    avgPH: Number,
    avgAmmonia: Number,
    totalReadings: Number,
    alerts: [{
      severity: String,
      message: String
    }]
  }
});

export default mongoose.model<IWaterData>('WaterData', WaterDataSchema);