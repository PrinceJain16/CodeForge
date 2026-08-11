const express = require('express');
const mysql = require('mysql2/promise');
const verifyToken = require('./authMiddleware');

const router = express.Router();

// Connect to database
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,      
    password: process.env.DB_PASSWORD, 
    database: process.env.DB_NAME,
    port: process.env.DB_PORT, 
    ssl: { rejectUnauthorized: false } 
});

// GET /api/problems - Fetch all problems with user's solved status
// GET /api/problems - Fetch problems with pagination, search, difficulty filter, and solved status
router.get('/', verifyToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        let { page = 1, limit = 10, difficulty, search } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        // Base query with user solved status check
        let query = `
            SELECT 
                p.id, 
                p.title, 
                p.difficulty,
                EXISTS (
                    SELECT 1 FROM submissions s 
                    WHERE s.problem_id = p.id 
                    AND s.user_id = ? 
                    AND s.status = 'ACCEPTED'
                ) AS is_solved
            FROM problems p
            WHERE 1=1
        `;

        let countQuery = 'SELECT COUNT(*) as total FROM problems WHERE 1=1';
        let params = [userId];
        let countParams = [];

        // Filter by difficulty if provided
        if (difficulty && difficulty !== 'All') {
            query += ' AND p.difficulty = ?';
            countQuery += ' AND difficulty = ?';
            params.push(difficulty);
            countParams.push(difficulty);
        }

        // Search by title if provided
        if (search) {
            query += ' AND p.title LIKE ?';
            countQuery += ' AND title LIKE ?';
            params.push(`%${search}%`);
            countParams.push(`%${search}%`);
        }

        // Add ordering, limit, and offset for pagination
        query += ` ORDER BY p.id ASC LIMIT ${limit} OFFSET ${offset}`;

        const [problems] = await db.query(query, params);
        const [countResult] = await db.query(countQuery, countParams);
        const totalProblems = countResult[0].total;

        // Format is_solved to true/false boolean for frontend
        const formattedProblems = problems.map(problem => ({
            ...problem,
            is_solved: problem.is_solved === 1
        }));

        res.status(200).json({ 
            success: true, 
            problems: formattedProblems,
            totalPages: Math.ceil(totalProblems / limit),
            currentPage: page,
            totalProblems
        });

    } catch (error) {
        console.error('Error fetching problems:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch problems' });
    }
});

// GET /api/problems/:id - Fetch single problem details and its test cases
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const problemId = req.params.id;

        // 1. Get problem details
        const [problems] = await db.query('SELECT * FROM problems WHERE id = ?', [problemId]);
        
        if (problems.length === 0) {
            return res.status(404).json({ success: false, message: 'Problem not found' });
        }

        // 2. Get test cases for this problem
        const [testCases] = await db.query('SELECT id, input, expected_output, is_sample FROM test_cases WHERE problem_id = ?', [problemId]);

        res.status(200).json({
            success: true,
            problem: problems[0],
            testCases: testCases
        });

    } catch (error) {
        console.error('Error fetching problem details:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;