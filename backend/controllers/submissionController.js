// backend/controllers/submissionController.js
const submissionQueue = require('../queues/submissionQueue');
const pool = require('../config/db');

exports.submitCode = async (req, res) => {
    const { problemId, code, language } = req.body;
    const userId = req.user.id;

    if (!code || !problemId) {
        return res.status(400).json({ message: 'Problem ID and code are required' });
    }

    try {
        // 1. Check if problem exists
        const [problems] = await pool.query('SELECT * FROM problems WHERE id = ?', [problemId]);
        if (problems.length === 0) {
            return res.status(404).json({ message: 'Problem not found' });
        }

        // 2. Save PENDING submission in MySQL
        const [result] = await pool.query(
            'INSERT INTO submissions (user_id, problem_id, code, language, status) VALUES (?, ?, ?, ?, ?)',
            [userId, problemId, code, language || 'cpp', 'PENDING']
        );
        const submissionId = result.insertId;

        // 3. Queue job with submissionId and expected output for evaluation
        await submissionQueue.add('execute-code', {
            submissionId,
            problemId,
            code,
            language: language || 'cpp',
            input: "5 7",          // Sample input
            expectedOutput: "12"    // Expected test case output
        });

        // 4. Immediately return submissionId
        res.status(202).json({
            message: 'Submission queued successfully',
            submissionId
        });
    } catch (error) {
        console.error('Submission Error:', error);
        res.status(500).json({ message: 'Server error processing submission' });
    }
};

// Polling endpoint to check submission status
exports.getSubmissionStatus = async (req, res) => {
    const { id } = req.params;

    try {
        const [rows] = await pool.query(
            'SELECT id, problem_id, language, status, output, error_message, created_at FROM submissions WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Submission not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Fetch Status Error:', error);
        res.status(500).json({ message: 'Server error fetching status' });
    }
};