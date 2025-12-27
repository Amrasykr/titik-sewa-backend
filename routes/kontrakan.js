const express = require('express');
const router = express.Router();
const multer = require('multer');
const kontrakanController = require('../controllers/kontrakanController');
const { requireAuth } = require('../middleware/auth');
const { validateKontrakan, validateImages } = require('../middleware/validation');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 3 // Max 3 files
  }
});

// GET /api/kontrakan - Get all kontrakan (Public)
router.get('/', kontrakanController.getAllKontrakan);

// GET /api/kontrakan/:id - Get kontrakan by ID (Public)
router.get('/:id', kontrakanController.getKontrakanById);

// POST /api/kontrakan - Create new kontrakan (Protected)
router.post(
  '/',
  requireAuth,
  upload.array('images', 3),
  validateImages,
  validateKontrakan,
  kontrakanController.createKontrakan
);

// PUT /api/kontrakan/:id - Update kontrakan (Protected, Owner only)
router.put(
  '/:id',
  requireAuth,
  upload.array('images', 3),
  validateImages,
  kontrakanController.updateKontrakan
);

// DELETE /api/kontrakan/:id - Delete kontrakan (Protected, Owner only)
router.delete('/:id', requireAuth, kontrakanController.deleteKontrakan);

module.exports = router;
