import { Router } from 'express';
import { authenticateOrg } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { persistUploadedFile, uploadImage } from '../middleware/upload.js';

const router = Router();

// Used during unauthenticated organization sign-up for uploading org logo
router.post('/logo', authLimiter, uploadImage.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach an image file.' });
    }
    await persistUploadedFile(req.file, 'images');
    res.status(201).json({
      url: `/uploads/images/${req.file.filename}`,
      originalName: req.file.originalname,
      size: req.file.size,
    });
  } catch (err) {
    next(err);
  }
});

// Used by authenticated organizations for event banners, logos, gallery, speakers, sponsors
router.post('/image', authenticateOrg, uploadImage.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach an image file.' });
    }
    await persistUploadedFile(req.file, 'images');
    res.status(201).json({
      url: `/uploads/images/${req.file.filename}`,
      originalName: req.file.originalname,
      size: req.file.size,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
