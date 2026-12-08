import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema(
  {
    registrationId: { type: String, index: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', index: true },
    to: { type: String, required: true },
    subject: { type: String, required: true },
    html: { type: String, required: true },
    text: { type: String, default: '' },
    mode: { type: String, enum: ['smtp', 'sandbox'], default: 'sandbox' },
    messageId: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

export const EmailLog = mongoose.model('EmailLog', emailLogSchema);
