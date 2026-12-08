import mongoose from 'mongoose';

const responseItemSchema = new mongoose.Schema(
  {
    fieldId: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, required: true },
    value: { type: mongoose.Schema.Types.Mixed, default: '' },
  },
  { _id: false }
);

const uploadedFileSchema = new mongoose.Schema(
  {
    fieldId: { type: String, required: true },
    fieldLabel: { type: String, required: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true },
    mimeType: { type: String, default: '' },
    size: { type: Number, default: 0 },
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    registrationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    ticketCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    ticketCategoryName: {
      type: String,
      required: true,
      trim: true,
    },
    participantName: {
      type: String,
      required: true,
      trim: true,
    },
    participantEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    participantPhone: {
      type: String,
      default: '',
      trim: true,
    },
    responses: {
      type: [responseItemSchema],
      default: [],
    },
    uploadedFiles: {
      type: [uploadedFileSchema],
      default: [],
    },
    qrPayload: {
      type: String,
      required: true,
    },
    checkedIn: {
      type: Boolean,
      default: false,
    },
    checkedInAt: {
      type: Date,
      default: null,
    },
    emailStatus: {
      type: String,
      enum: ['sent', 'sandbox', 'failed'],
      default: 'sandbox',
    },
    emailLogId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EmailLog',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

registrationSchema.index({ eventId: 1, createdAt: -1 });
registrationSchema.index({ organizationId: 1, createdAt: -1 });
registrationSchema.index({ eventId: 1, participantEmail: 1 });

export const Registration = mongoose.model('Registration', registrationSchema);
