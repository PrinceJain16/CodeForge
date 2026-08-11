// backend/scripts/setupDb.js
const pool = require('../config/db');

async function setupDatabase() {
    try {
        console.log("Connecting to Aiven MySQL database...");

        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role ENUM('student', 'admin') DEFAULT 'student',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("✅ Users table created.");

        await pool.query(`
            CREATE TABLE IF NOT EXISTS problems (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(100) NOT NULL,
                description TEXT NOT NULL,
                difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
                time_limit_ms INT DEFAULT 1000,
                memory_limit_mb INT DEFAULT 256,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("✅ Problems table created.");

        await pool.query(`
            CREATE TABLE IF NOT EXISTS test_cases (
                id INT AUTO_INCREMENT PRIMARY KEY,
                problem_id INT NOT NULL,
                input_data TEXT NOT NULL,
                expected_output TEXT NOT NULL,
                is_hidden BOOLEAN DEFAULT TRUE,
                FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
            )
        `);
        console.log("✅ Test Cases table created.");

        await pool.query(`
            CREATE TABLE IF NOT EXISTS submissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                problem_id INT NOT NULL,
                code TEXT NOT NULL,
                language VARCHAR(20) DEFAULT 'cpp',
                status ENUM('Pending', 'Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Compilation Error', 'Runtime Error') DEFAULT 'Pending',
                execution_time_ms INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
            )
        `);
        console.log("✅ Submissions table created.");

        console.log("🎉 All CodeForge tables set up successfully!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Error creating tables:", error);
        process.exit(1);
    }
}

setupDatabase();