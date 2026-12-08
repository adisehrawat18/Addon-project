import { Router } from 'express';
import { authenticateOrg } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

// Used during unauthenticated organization sign-up for uploading org logo
router.post('/logo', authLimiter, uploadImage.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please attach an image file.' });
  }
  res.status(201).json({
    url: `/uploads/images/${req.file.filename}`,
    originalName: req.file.originalname,
    size: req.file.size,
  });
});

// Used by authenticated organizations for event banners, logos, gallery, speakers, sponsors
router.post('/image', authenticateOrg, uploadImage.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please attach an image file.' });
  }
  res.status(201).json({
    url: `/uploads/images/${req.file.filename}`,
    originalName: req.file.originalname,
    size: req.file.size,
  });
});

export default router;
