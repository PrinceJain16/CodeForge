
const pool = require('../config/db');

// Get all problems (for the problem list/dashboard)
exports.getAllProblems = async (req, res) => {
  try {
    // We only select high-level details for the list view
    const [problems] = await pool.query(
      'SELECT id, title, difficulty, time_limit_ms, memory_limit_mb FROM problems ORDER BY id ASC'
    );
    res.json(problems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching problems' });
  }
};

// Get a single problem by ID (for the solving arena)
exports.getProblemById = async (req, res) => {
  const { id } = req.params;
  try {
    const [problems] = await pool.query('SELECT * FROM problems WHERE id = ?', [id]);
    
    if (problems.length === 0) {
      return res.status(404).json({ message: 'Problem not found' });
    }
    
    res.json(problems[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching problem' });
  }
};

// Create a new problem (Protected Route)
exports.createProblem = async (req, res) => {
  const { title, description, difficulty, time_limit_ms, memory_limit_mb } = req.body;

  // Basic RBAC check - Ensure the user is an admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Admins only' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO problems (title, description, difficulty, time_limit_ms, memory_limit_mb) VALUES (?, ?, ?, ?, ?)',
      [title, description, difficulty, time_limit_ms || 1000, memory_limit_mb || 256]
    );

    res.status(201).json({
      message: 'Problem created successfully',
      problemId: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating problem' });
  }
};