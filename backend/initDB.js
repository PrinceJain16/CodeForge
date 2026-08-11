const fs = require('fs');
const path = require('path');

// Auto-run schema on server startup
async function initDb() {
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        await pool.query(sql);
        console.log('Database tables initialized successfully.');
    } catch (err) {
        console.error('Database initialization failed:', err.message);
    }
}

initDb();