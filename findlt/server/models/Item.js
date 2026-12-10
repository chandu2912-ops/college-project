import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    clientId: { type: String, index: true },
    type: { type: String, enum: ['lost', 'found'], required: true },
    userId: { type: String, required: true },
    reporterName: { type: String, required: true },
    itemName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    date: { type: String, required: true },
    time: { type: String, default: '12:00' },
    location: { type: String, required: true, trim: true },
    color: { type: String, default: '' },
    brand: { type: String, default: '' },
    identifyingFeatures: { type: String, default: '' },
    contactPrivate: { type: String, default: '' },
    status: { type: String, enum: ['active', 'matched', 'recovered'], default: 'active' },
    privateVerification: {
      questions: [
        {
          q: String,
          a: String,
        },
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.model('Item', itemSchema);
