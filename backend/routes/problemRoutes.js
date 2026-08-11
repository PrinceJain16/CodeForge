
const express = require('express');
const router = express.Router();
const problemController = require('../controllers/problemController');
const authMiddleware = require('../middleware/auth'); // Protects routes

// Public routes (Anyone can view problems)
router.get('/', problemController.getAllProblems);
router.get('/:id', problemController.getProblemById);

// Protected routes (Only logged-in admins can create problems)
router.post('/', authMiddleware, problemController.createProblem);

module.exports = router;