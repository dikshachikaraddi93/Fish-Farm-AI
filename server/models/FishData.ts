import mongoose, { Document, Schema } from 'mongoose';

export interface IFishData extends Document {
  userId: mongoose.Types.ObjectId;
  fishCount: number;
  averageWeight: number;
  temperature: number;
  dissolvedOxygen: number;
  ph: number;
  ammonia: number;
  recordDate: Date;
}

const FishDataSchema: Schema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fishCount: {
    type: Number,
    required: true
  },
  averageWeight: {
    type: Number,
    required: true
  },
  temperature: {
    type: Number,
    required: true
  },
  dissolvedOxygen: {
    type: Number,
    required: true
  },
  ph: {
    type: Number,
    required: true
  },
  ammonia: {
    type: Number,
    required: true
  },
  recordDate: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model<IFishData>('FishData', FishDataSchema);