const express = require('express');
const {
  uploadBackup,
  downloadBackup,
  listBackups,
  deleteBackup,
} = require('../controllers/backupController');
const authMiddleware = require('../middlewares/auth');

const router = express.Router();

// Todas las rutas de backup requieren autenticación
router.use(authMiddleware);

// POST /api/backup/upload
router.post('/upload', uploadBackup);

// GET /api/backup/download
router.get('/download', downloadBackup);

// GET /api/backup/list
router.get('/list', listBackups);

// DELETE /api/backup/:id
router.delete('/:id', deleteBackup);

module.exports = router;