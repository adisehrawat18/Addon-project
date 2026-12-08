import mongoose from 'mongoose';

const fileAssetSchema = new mongoose.Schema(
  {
    subdir: { type: String, required: true, enum: ['images', 'participants'] },
    filename: { type: String, required: true, unique: true, index: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export const FileAsset = mongoose.model('FileAsset', fileAssetSchema);
