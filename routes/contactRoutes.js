const express = require('express');
const router = express.Router();
const { submitContact, getAllSubmissions, deleteSubmission } = require('../controllers/contactController');
const verifyToken = require('../middleware/auth');

router.post('/', submitContact);                          // public — form submit
router.get('/', verifyToken, getAllSubmissions);          // admin — view submissions
router.delete('/:id', verifyToken, deleteSubmission);    // admin — delete submission

module.exports = router;