require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { Queue, QueueEvents, Job } = require('bullmq');
const IORedis = require('ioredis');
const mysql = require('mysql2/promise');
const authRoutes = require('./authRoutes');
const problemRoutes = require('./problemRoutes');
// const verifyToken = require('./middleware/verifyToken');
const contestRoutes = require('./routes/contestRoutes');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/contests', contestRoutes);
// ==========================================
// 1. Database Connection (Aiven MySQL)
// ==========================================
const pool = require('./db');

// ==========================================
// 2. Redis & BullMQ Connection
// ==========================================
const redisConnection = new IORedis({ 
    host: process.env.REDIS_HOST || '127.0.0.1', 
    port: process.env.REDIS_PORT || 6379, 
    maxRetriesPerRequest: null // Required by BullMQ
});
const submissionQueue = new Queue('code-submissions', { connection: redisConnection });
const queueEvents = new QueueEvents('code-submissions', { connection: redisConnection });

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"
    
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
        req.user = decoded; // Attach the decoded user payload to the request
        next();
    });
};
// Middleware to check if the authenticated user is an admin
// Middleware to check if the authenticated user is an admin
const verifyAdmin = async (req, res, next) => {
    try {
        console.log("Decoded Token User:", req.user);

        // Notice we check for req.user.userId here instead of req.user.id
        if (!req.user || (!req.user.userId && !req.user.email)) {
            return res.status(401).json({ success: false, message: 'Authentication invalid. Please log in again.' });
        }

        let query = '';
        let params = [];
        
        if (req.user.userId) {
            query = 'SELECT role FROM users WHERE id = ?';
            params = [req.user.userId];
        } else {
            query = 'SELECT role FROM users WHERE email = ?';
            params = [req.user.email];
        }

        const [users] = await pool.query(query, params);
        
        if (users.length === 0 || users[0].role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admins only.' });
        }

        next();
    } catch (error) {
        console.error('Admin verification error:', error);
        res.status(500).json({ success: false, message: 'Server error during admin check' });
    }
};

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================
// 1. Register a new user
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user already exists
        const [existingUsers] = await pool.query(
            'SELECT * FROM users WHERE email = ? OR username = ?', 
            [email, username]
        );
        if (existingUsers.length > 0) {
            return res.status(400).json({ error: 'Username or email already taken' });
        }

        // Hash password and insert
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        res.status(201).json({ success: true, message: 'User registered successfully' });
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// POST: Create a new problem (Admin only)
// POST: Create a new problem (Admin only)
app.post('/api/problems', authenticateToken, verifyAdmin, async (req, res) => {
    const { title, description, difficulty, constraints, testCases } = req.body;

    if (!title || !description || !difficulty) {
        return res.status(400).json({ success: false, message: 'Title, description, and difficulty are required.' });
    }

    try {
        // 1. Insert the problem into the database
        const [problemResult] = await pool.query(
            'INSERT INTO problems (title, description, difficulty, constraints) VALUES (?, ?, ?, ?)',
            [title, description, difficulty, constraints || '']
        );

        const problemId = problemResult.insertId;

        // 2. Insert test cases if provided
        if (testCases && Array.isArray(testCases) && testCases.length > 0) {
            for (const tc of testCases) {
                await pool.query(
                    'INSERT INTO test_cases (problem_id, input, expected_output, is_sample) VALUES (?, ?, ?, ?)',
                    [problemId, tc.input, tc.expected_output, tc.is_sample ? 1 : 0]
                );
            }
        }

        res.status(201).json({
            success: true,
            message: 'Problem created successfully!',
            problemId: problemId
        });

    } catch (error) {
        console.error('Error creating problem:', error);
        res.status(500).json({ success: false, message: 'Server error while creating problem' });
    }
});

// 2. Login user
app.post('/api/auth/login', async (req, res) => {
    try {
        
        const { email, password } = req.body;

        // Find user
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        const user = users[0];

        // Check password
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        // Generate Token
        const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET, 
    { expiresIn: '7d' }
);

        res.json({
    success: true,
    token,
    user: { id: user.id, username: user.username, email: user.email, role: user.role }
});
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
// ==========================================
// 3. Initialize HTTP Server and WebSockets
// ==========================================
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

io.on('connection', (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);
    
    socket.on('subscribeToSubmission', (submissionId) => {
        socket.join(`submission_${submissionId}`);
        console.log(`Client subscribed to room: submission_${submissionId}`);
    });

    socket.on('disconnect', () => {
        console.log(`🔴 Client disconnected: ${socket.id}`);
    });
});

// ==========================================
// 4. WebSocket Events from BullMQ
// ==========================================
queueEvents.on('completed', async ({ jobId }) => {
    try {
        // Pass submissionQueue instead of queueEvents.queue
        const job = await Job.fromId(submissionQueue, jobId);
        if (job) {
            const submissionId = job.data.submissionId;
            const [rows] = await pool.query('SELECT status, output, error_message FROM submissions WHERE id = ?', [submissionId]);
            
            if (rows.length > 0) {
                io.to(`submission_${submissionId}`).emit('statusUpdate', rows[0]);
                console.log(`🚀 Emitted real-time update for Submission ${submissionId}`);
            }
        }
    } catch (err) {
        console.error('Error handling completed job event:', err);
    }
});

queueEvents.on('failed', async ({ jobId }) => {
    try {
        // Pass submissionQueue instead of queueEvents.queue
        const job = await Job.fromId(submissionQueue, jobId);
        if (job) {
            const submissionId = job.data.submissionId;
            const [rows] = await pool.query('SELECT status, error_message FROM submissions WHERE id = ?', [submissionId]);
            
            if (rows.length > 0) {
                io.to(`submission_${submissionId}`).emit('statusUpdate', rows[0]);
                console.log(`🚀 Emitted real-time error for Submission ${submissionId}`);
            }
        }
    } catch (err) {
        console.error('Error handling failed job event:', err);
    }
});

// ==========================================
// 5. API Routes
// ==========================================
// Submit code to queue and database
// Submit code to queue and database
app.post('/api/submissions', async (req, res) => {
    try {
        const { problem_id, language, code } = req.body;
        
        const user_id = req.user ? req.user.id : 1; 
        const status = 'PENDING';

        // Added 'code' to the columns and values list
        const query = `INSERT INTO submissions (user_id, problem_id, language, code, status) VALUES (?, ?, ?, ?, ?)`;
        const values = [user_id, problem_id || 1, language || 'cpp', code || '', status];

        const [result] = await pool.query(query, values);
        const submissionId = result.insertId;

        // Push job into BullMQ queue for the worker to process
        await submissionQueue.add('run-code', {
            submissionId,
            code,
            language: language || 'cpp'
        });
        
        res.json({ 
            success: true, 
            message: 'Submission created and queued successfully',
            submissionId 
        });
    } catch (error) {
        console.error('Server/Database Error:', error);
        res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
});

// Check status (fallback for standard HTTP requests)
// Get submission status by ID (used for reliable frontend syncing)
app.get('/api/submissions/:id', async (opReq, opRes) => {
    try {
        const [rows] = await pool.query('SELECT * FROM submissions WHERE id = ?', [opReq.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Submission not found' });
        opRes.json({ success: true, submission: rows[0] });
    } catch (err) {
        opRes.status(500).json({ error: err.message });
    }
});
// ==========================================
// 6. Start Server
// ==========================================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 CodeForge Backend & WebSockets running on port ${PORT}`);
});