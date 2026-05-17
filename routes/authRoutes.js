const express = require('express');
const router = express.Router();
const { login, seedAdmin, verify } = require('../controllers/authController');
const verifyToken = require('../middleware/auth');

router.post('/login', login);
router.get('/seed', seedAdmin);          // Run once: POST /api/auth/seed
router.get('/verify', verifyToken, verify);

module.exports = router;