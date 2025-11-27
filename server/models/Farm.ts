import mongoose, { Document, Schema } from 'mongoose';

export interface IFarm extends Document {
  name: string;
  location: string;
  numberOfPonds: number;
  ponds: any[];
  createdAt: Date;
}

const FarmSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  numberOfPonds: {
    type: Number,
    required: true,
    min: 1
  },
  ponds: [{
    type: Schema.Types.Mixed
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model<IFarm>('Farm', FarmSchema);