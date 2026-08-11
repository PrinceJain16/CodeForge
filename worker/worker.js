require('dotenv').config(); // MUST BE AT THE VERY TOP

const { Worker } = require('bullmq');
const IORedis = require('ioredis');
const mysql = require('mysql2/promise');
const executeCpp = require('./executeCpp');

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,      
    password: process.env.DB_PASSWORD, 
    database: process.env.DB_NAME,
    port: process.env.DB_PORT, 
    ssl: { rejectUnauthorized: false } 
});

const redisConnection = new IORedis({
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: process.env.REDIS_PORT || 6379,
    maxRetriesPerRequest: null
});

console.log("👷 Worker node is running and evaluating multi-test cases...");

const codeWorker = new Worker('code-submissions', async (job) => {
    const { submissionId } = job.data;
    console.log(`\n📥 Processing Submission ID: ${submissionId}`);

    try {
        const [submissions] = await db.query('SELECT * FROM submissions WHERE id = ?', [submissionId]);
        if (submissions.length === 0) throw new Error(`Submission ID ${submissionId} not found.`);

        const submission = submissions[0];
        const code = job.data.code || submission.code;
        const problemId = submission.problem_id;

        // Set status to PROCESSING
        await db.query('UPDATE submissions SET status = ? WHERE id = ?', ['PROCESSING', submissionId]);

        // Fetch ALL test cases, sorted so sample cases run first
        const [testCases] = await db.query(
            'SELECT input, expected_output, is_sample FROM test_cases WHERE problem_id = ? ORDER BY is_sample DESC, id ASC', 
            [problemId]
        );

        if (testCases.length === 0) {
            throw new Error(`No test cases found for problem ID ${problemId}`);
        }

        let finalOutput = ''; // Stores output for the user to see (usually the first sample case)

        // ==========================================
        // THE EXECUTION LOOP
        // ==========================================
        for (let i = 0; i < testCases.length; i++) {
            const tc = testCases[i];
            const input = tc.input || "";
            const expected = (tc.expected_output || "").trim();
            let actualOutput = '';

            try {
                // Run the isolated C++ execution
                const rawOutput = await executeCpp(code, input);
                actualOutput = rawOutput.trim();
            } catch (executionError) {
                // If it fails here, it's TLE, MLE, or Compile Error
                let errType = executionError.type || 'RUNTIME_ERROR';
                let errMsg = executionError.message || 'Unknown runtime error';

                // Map Linux OOM "Killed" or code 137 to MEMORY_LIMIT_EXCEEDED
                if (errMsg.includes('Killed') || errType === 'MEMORY_LIMIT_EXCEEDED') {
                    errType = 'MEMORY_LIMIT_EXCEEDED';
                    errMsg = 'Program exceeded the 256MB memory limit.';
                } else if (errType === 'TIME_LIMIT_EXCEEDED') {
                    errType = 'TIME_LIMIT_EXCEEDED';
                    errMsg = 'Execution took longer than 2.0 seconds.';
                }

                // If it's not a general compile error, pinpoint the exact test case
                if (errType !== 'COMPILE_ERROR') {
                    errMsg = `Failed on Test Case ${i + 1}/${testCases.length}\n${errMsg}`;
                }

                console.log(`🛑 ${errType}: ${errMsg.split('\n')[0]}`);
                await db.query(
                    'UPDATE submissions SET status = ?, error_message = ?, output = NULL WHERE id = ?',
                    [errType, errMsg, submissionId]
                );
                return { status: errType, error: errMsg }; // Early exit
            }

            // Save the output of the first test case to show the user as a baseline
            if (i === 0) finalOutput = actualOutput;

            // Check for Wrong Answer
            if (expected && actualOutput !== expected && !actualOutput.includes(expected)) {
                const waMessage = `Wrong Answer on Test Case ${i + 1}/${testCases.length}.\nInput: ${input}\nExpected: ${expected}\nActual: ${actualOutput}`;
                
                console.log(`🎯 Status: WRONG_ANSWER on TC ${i + 1}`);
                await db.query(
                    'UPDATE submissions SET status = ?, error_message = ?, output = NULL WHERE id = ?',
                    ['WRONG_ANSWER', waMessage, submissionId]
                );
                return { status: 'WRONG_ANSWER', error: waMessage }; // Early exit
            }
        }

        // ==========================================
        // ALL TEST CASES PASSED
        // ==========================================
        console.log(`🎯 Status: ACCEPTED (Passed ${testCases.length} cases)`);
        await db.query(
            'UPDATE submissions SET status = ?, output = ?, error_message = NULL WHERE id = ?',
            ['ACCEPTED', finalOutput, submissionId]
        );

        return { status: 'ACCEPTED', output: finalOutput };

    } catch (error) {
        // Fallback for general server/DB failures
        console.log(`❌ Execution Failed for Submission ${submissionId}`);
        let errorType = error.type || 'INTERNAL_ERROR';
        let errorMessage = error.message || 'An unknown error occurred';

        await db.query(
            'UPDATE submissions SET status = ?, error_message = ?, output = NULL WHERE id = ?',
            [errorType, errorMessage, submissionId]
        );
        throw new Error(errorMessage);
    }
}, { connection: redisConnection });