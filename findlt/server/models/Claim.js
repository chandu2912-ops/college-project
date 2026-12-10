import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema(
  {
    matchId: { type: String, required: true },
    lostItemId: { type: String, required: true },
    foundItemId: { type: String, required: true },
    claimantId: { type: String, required: true },
    claimantName: { type: String, required: true },
    answers: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
    notes: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    recoveryStatus: {
      type: String,
      enum: ['verification_pending', 'ready_for_pickup', 'recovered', 'rejected'],
      default: 'verification_pending',
    },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('Claim', claimSchema);
