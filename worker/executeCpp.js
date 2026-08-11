const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { v4: uuidv4 } = require('uuid'); 

// Create a temp directory in your backend folder if it doesn't exist
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

const executeCpp = (code, input) => {
    return new Promise((resolve, reject) => {
        const jobId = uuidv4();
        const filename = `${jobId}.cpp`;
        const outname = `${jobId}.out`;
        const filePath = path.join(tempDir, filename);

        // 1. Save the code to a temporary file
        fs.writeFileSync(filePath, code);

        // 2. Configure strict Docker isolation arguments
        const dockerArgs = [
            'run',
            '--rm',                     // Automatically delete the container after it finishes
            '-i',                       // Interactive mode (keeps STDIN open so we can pipe test cases)
            '--network', 'none',        // Disable internet access to prevent malicious downloads
            '--memory', '256m',         // Enforce strict Memory Limit Exceeded (MLE)
            '--cpus', '1.0',            // Limit CPU usage
            '-v', `${tempDir}:/app`,    // Map your local temp folder to /app inside the container
            '-w', '/app',               // Set the working directory inside the container
            'gcc:latest',               // Use the official GCC image
            'sh', '-c',                 // Run shell commands inside the container
            
            // Compile the code. If successful, run it with a 2.0-second Time Limit Exceeded (TLE)
            `g++ ${filename} -o ${outname} && timeout 2s ./${outname}`
        ];

        // 3. Spawn the isolated process
        const child = spawn('docker', dockerArgs);

        let stdoutData = '';
        let stderrData = '';

        // Pipe the test case input directly into the container
        if (input) {
            child.stdin.write(input);
            child.stdin.end();
        }

        // Capture standard output
        child.stdout.on('data', (data) => {
            stdoutData += data.toString();
        });

        // Capture standard error (Compile errors or Runtime errors)
        child.stderr.on('data', (data) => {
            stderrData += data.toString();
        });

        child.on('close', (code) => {
            // Clean up files asynchronously so we don't block the server
            fs.unlink(filePath, () => {});
            const outPath = path.join(tempDir, outname);
            if (fs.existsSync(outPath)) {
                fs.unlink(outPath, () => {});
            }

            if (code !== 0) {
                // Code 124 is the specific exit code thrown by the Linux 'timeout' command
                if (code === 124) {
                    return reject({ type: 'TIME_LIMIT_EXCEEDED', message: 'Execution took longer than 2.0 seconds.' });
                }
                if (code === 137) {
                    return reject({ type: 'MEMORY_LIMIT_EXCEEDED', message: 'Program exceeded the 256MB memory limit.' });
                }
                // Determine if it was a compile error or a general runtime error
                if (stderrData.includes('error:')) {
                     return reject({ type: 'COMPILE_ERROR', message: stderrData.trim() });
                }
                
                return reject({ type: 'RUNTIME_ERROR', message: stderrData.trim() || `Process crashed with code ${code}` });
            }
            
            resolve(stdoutData);
        });
    });
};

module.exports = executeCpp;