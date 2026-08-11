const express = require('express');
const router = express.Router();
const db = require('../db'); // Adjust this path if your db connection is elsewhere
const verifyToken = require('../middleware/auth'); // Adjust path to your auth middleware

// 1. Create a new contest
router.post('/create', verifyToken, async (req, res) => {
    const { title, description, start_time, end_time, is_public, problems } = req.body;
    const creatorId = req.user.userId;

    // Generate a random 6-character invite code for private contests
    const inviteCode = is_public ? null : Math.random().toString(36).substring(2, 8).toUpperCase();

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // Insert the contest
        const [contestResult] = await connection.query(
            `INSERT INTO contests (title, description, start_time, end_time, is_public, invite_code, creator_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [title, description, start_time, end_time, is_public, inviteCode, creatorId]
        );
        
        const contestId = contestResult.insertId;

        // Insert the mapped problems
        if (problems && problems.length > 0) {
            const problemValues = problems.map((p, index) => [contestId, p.problem_id, p.points, index + 1]);
            await connection.query(
                `INSERT INTO contest_problems (contest_id, problem_id, points, display_order) VALUES ?`,
                [problemValues]
            );
        }

        // Automatically register the creator for their own contest
        await connection.query(
            `INSERT INTO contest_participants (contest_id, user_id) VALUES (?, ?)`,
            [contestId, creatorId]
        );

        await connection.commit();
        res.status(201).json({ success: true, message: 'Contest created successfully', contestId, inviteCode });
    } catch (error) {
        await connection.rollback();
        console.error('Error creating contest:', error);
        res.status(500).json({ success: false, message: 'Failed to create contest' });
    } finally {
        connection.release();
    }
});

// Add this to contestRoutes.js

// Get user's hosted contests
router.get('/my-hosted', verifyToken, async (req, res) => {
    const userId = req.user.userId || req.user.id;
    try {
        const [contests] = await db.query(
            `SELECT id, title, start_time, end_time, is_public, invite_code 
             FROM contests 
             WHERE creator_id = ? 
             ORDER BY created_at DESC`,
            [userId]
        );
        res.status(200).json({ success: true, contests });
    } catch (error) {
        console.error('Error fetching hosted contests:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch hosted contests' });
    }
});

// Get single contest details along with its problems
// Get single contest details
router.get('/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        // 1. Fetch contest details
        const [contests] = await db.query('SELECT * FROM contests WHERE id = ?', [id]);
        
        if (!contests || contests.length === 0) {
            return res.status(404).json({ success: false, message: 'Contest not found in database' });
        }

        // 2. Safely fetch assigned problems
        let problems = [];
        try {
            const [pRows] = await db.query(
                `SELECT p.*, cp.points, cp.display_order
                 FROM contest_problems cp
                 JOIN problems p ON cp.problem_id = p.id
                 WHERE cp.contest_id = ?
                 ORDER BY cp.display_order ASC`,
                [id]
            );
            problems = pRows;
        } catch (pErr) {
            console.warn("Could not load contest problems:", pErr.message);
        }

        return res.status(200).json({ 
            success: true, 
            contest: contests[0], 
            problems 
        });
    } catch (error) {
        console.error('Error fetching contest details:', error);
        return res.status(500).json({ success: false, message: error.message });
    }
});

// 2. Get all public contests with registration status for the user
router.get('/', verifyToken, async (req, res) => {
    const userId = req.user.userId || req.user.id;
    try {
        const [contests] = await db.query(
            `SELECT c.id, c.title, c.start_time, c.end_time, c.is_public,
                    CASE WHEN cp.user_id IS NOT NULL THEN TRUE ELSE FALSE END AS is_registered
             FROM contests c
             LEFT JOIN contest_participants cp ON c.id = cp.contest_id AND cp.user_id = ?
             WHERE c.is_public = TRUE 
             ORDER BY c.start_time DESC`,
            [userId]
        );
        res.status(200).json({ success: true, contests });
    } catch (error) {
        console.error('Error fetching contests:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch contests' });
    }
});

// 3. Register for a contest
router.post('/:id/register', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { invite_code } = req.body;
    const userId = req.user.userId;

    try {
        // Fetch contest details to check privacy and existence
        const [contests] = await db.query(`SELECT * FROM contests WHERE id = ?`, [id]);
        if (contests.length === 0) return res.status(404).json({ success: false, message: 'Contest not found' });
        
        const contest = contests[0];

        // Check invite code if private
        if (!contest.is_public && contest.invite_code !== invite_code) {
            return res.status(403).json({ success: false, message: 'Invalid invite code' });
        }

        // Register the user
        await db.query(
            `INSERT IGNORE INTO contest_participants (contest_id, user_id) VALUES (?, ?)`,
            [id, userId]
        );

        res.status(200).json({ success: true, message: 'Successfully registered for the contest' });
    } catch (error) {
        console.error('Error registering for contest:', error);
        res.status(500).json({ success: false, message: 'Failed to register' });
    }
});

// 4. Get Contest Leaderboard
router.get('/:id/leaderboard', verifyToken, async (req, res) => {
    const { id } = req.params;

    try {
        const [leaderboard] = await db.query(
            `SELECT 
                u.username, 
                cp.total_score, 
                cp.penalty_time 
             FROM contest_participants cp
             JOIN users u ON cp.user_id = u.id
             WHERE cp.contest_id = ?
             ORDER BY cp.total_score DESC, cp.penalty_time ASC`,
            [id]
        );
        
        res.status(200).json({ success: true, leaderboard });
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch leaderboard' });
    }
});

module.exports = router;