const express = require('express');
const { body } = require('express-validator');
const { register, login, getProfile } = require('../controllers/authController');
const authMiddleware = require('../middlewares/auth');

const router = express.Router();

// POST /api/auth/register
router.post(
  '/register',
  [
    body('restaurantName')
      .trim()
      .notEmpty()
      .withMessage('El nombre del restaurante es obligatorio.')
      .isLength({ min: 2, max: 100 })
      .withMessage('El nombre debe tener entre 2 y 100 caracteres.'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('Ingrese un email válido.')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 6 })
      .withMessage('La contraseña debe tener al menos 6 caracteres.'),
  ],
  register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Ingrese un email válido.')
      .normalizeEmail(),
    body('password').notEmpty().withMessage('La contraseña es obligatoria.'),
  ],
  login
);

// GET /api/auth/profile (protegida)
router.get('/profile', authMiddleware, getProfile);

module.exports = router;