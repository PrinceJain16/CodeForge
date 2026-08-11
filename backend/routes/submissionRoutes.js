// backend/routes/submissionRoutes.js
const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, submissionController.submitCode);
router.get('/:id', authMiddleware, submissionController.getSubmissionStatus); // Add this!

module.exports = router;