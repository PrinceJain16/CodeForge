import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

export default function Workspace() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [problem, setProblem] = useState(null);
    const [testCases, setTestCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [code, setCode] = useState('#include <iostream>\n\nint main() {\n    // Your code here\n    return 0;\n}');
    const [language, setLanguage] = useState('cpp');
    const [submissionId, setSubmissionId] = useState(null);
    const [status, setStatus] = useState('IDLE'); 
    const [outputData, setOutputData] = useState(null);

    // Fetch problem details and test cases dynamically based on URL ID
    useEffect(() => {
        const fetchProblem = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const res = await fetch(`http://localhost:5000/api/problems/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success) {
                    setProblem(data.problem);
                    setTestCases(data.testCases || []);
                } else {
                    alert(data.message);
                    navigate('/problems');
                }
            } catch (err) {
                console.error('Failed to fetch problem:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProblem();
    }, [id, navigate]);

    // Real-time WebSocket status updates with polling fallback
    useEffect(() => {
        let intervalId = null;

        if (submissionId) {
            socket.emit('joinRoom', `submission_${submissionId}`);

            socket.on('statusUpdate', (data) => {
                setStatus(data.status);
                setOutputData(data);
            });

            if (status === 'PROCESSING' || status === 'PENDING') {
                intervalId = setInterval(async () => {
                    try {
                        const res = await fetch(`http://localhost:5000/api/submissions/${submissionId}`);
                        const data = await res.json();
                        if (data.success && data.submission.status !== 'PENDING' && data.submission.status !== 'PROCESSING') {
                            setStatus(data.submission.status);
                            setOutputData({
                                output: data.submission.output,
                                error_message: data.submission.error_message
                            });
                            clearInterval(intervalId);
                        }
                    } catch (err) {
                        console.error('Polling sync error:', err);
                    }
                }, 1000);
            }
        }

        return () => {
            socket.off('statusUpdate');
            if (intervalId) clearInterval(intervalId);
        };
    }, [submissionId, status]);

    const handleSubmit = async () => {
        setStatus('PENDING');
        setOutputData(null);

        const token = localStorage.getItem('token');

        try {
            const response = await fetch('http://localhost:5000/api/submissions', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    problem_id: parseInt(id),
                    language: language,
                    code: code
                })
            });

            const data = await response.json();
            if (data.success) {
                setSubmissionId(data.submissionId);
                setStatus('PROCESSING');
            } else {
                setStatus('ERROR');
                setOutputData({ error_message: data.error || data.message });
            }
        } catch (err) {
            setStatus('ERROR');
            setOutputData({ error_message: 'Failed to connect to CodeForge server.' });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#090d16] text-slate-200 flex items-center justify-center font-sans">
                <div className="text-cyan-400 font-mono text-lg animate-pulse">Loading Workspace...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#090d16] text-slate-200 flex flex-col font-sans">
            
            {/* ================= NAVBAR ================= */}
            <header className="h-14 border-b border-slate-800 bg-[#0d1322] px-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button 
                        onClick={() => navigate('/problems')}
                        className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center space-x-1 cursor-pointer"
                    >
                        <span>&larr; Catalog</span>
                    </button>
                    <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black px-3 py-1 rounded-lg tracking-wider shadow-lg shadow-cyan-500/20 text-lg">
                            CF
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            Code<span className="text-cyan-400">Forge</span>
                        </span>
                    </div>
                </div>
                
                <div className="flex items-center space-x-4 text-sm">
                    <span className="text-slate-400">Problem #{problem?.id}: <strong className="text-slate-200">{problem?.title}</strong></span>
                    <div className="h-4 w-[1px] bg-slate-700"></div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        problem?.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        problem?.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                        {problem?.difficulty}
                    </span>
                </div>
            </header>

            {/* ================= MAIN SPLIT LAYOUT ================= */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-hidden">
                
                {/* LEFT PANE: Problem Description, Test Cases & Constraints */}
                <div className="lg:col-span-5 bg-[#0d1322] border border-slate-800 rounded-xl p-6 flex flex-col overflow-y-auto shadow-xl">
                    
                    {/* Title & Difficulty on the same line */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                        <h1 className="text-xl font-extrabold text-cyan-400 tracking-wide">
                            {problem?.id}. {problem?.title}
                        </h1>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
                            problem?.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            problem?.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}>
                            {problem?.difficulty}
                        </span>
                    </div>
                    
                    <p className="text-slate-300 text-sm leading-relaxed mb-6 whitespace-pre-wrap">
                        {problem?.description}
                    </p>

                    {/* Dynamic Test Cases Section */}
                    {testCases
                        .filter(tc => tc.is_sample === 1 || tc.is_sample === true) // Show only sample test cases
                        .map((tc, index) => (
                            <div key={tc.id || index} className="mb-5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                                    Example {index + 1}
                                </h3>
                                <div className="bg-[#070a12] border border-slate-800/80 rounded-lg p-3 font-mono text-xs text-slate-300 space-y-1.5">
                                    <p><span className="text-slate-500">Input:</span> {tc.input}</p>
                                    <p><span className="text-slate-500">Output:</span> {tc.expected_output}</p>
                                </div>
                            </div>
                    ))}

                    {/* Constraints Section (if available in database) */}
                    {problem?.constraints && (
                        <div className="mt-2">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Constraints:</h3>
                            <div className="bg-[#070a12] border border-slate-800/80 rounded-lg p-3 font-mono text-xs text-slate-300">
                                <p className="whitespace-pre-wrap">{problem.constraints}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* RIGHT PANE: Code Editor & Execution Terminal */}
                <div className="lg:col-span-7 flex flex-col space-y-4">
                    
                    {/* Editor Toolbar */}
                    <div className="bg-[#0d1322] border border-slate-800 rounded-xl p-3 flex items-center justify-between shadow-lg">
                        <select 
                            value={language} 
                            onChange={(e) => setLanguage(e.target.value)}
                            className="bg-[#131b2e] border border-slate-700 text-xs font-semibold rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
                        >
                            <option value="cpp">C++ (GCC 12)</option>
                            <option value="python" disabled>Python 3 (Coming Soon)</option>
                        </select>

                        <button 
                            onClick={handleSubmit}
                            disabled={status === 'PENDING' || status === 'PROCESSING'}
                            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold px-5 py-2 rounded-lg shadow-md shadow-cyan-500/20 transition-all disabled:opacity-50 flex items-center space-x-2 cursor-pointer"
                        >
                            {(status === 'PENDING' || status === 'PROCESSING') && (
                                <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            )}
                            <span>{status === 'PROCESSING' ? 'Evaluating...' : 'Run & Submit'}</span>
                        </button>
                    </div>

                    {/* Code Editor Box */}
                    <div className="flex-1 bg-[#0d1322] border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-xl">
                        <div className="bg-[#121929] px-4 py-2 border-b border-slate-800 text-xs font-mono text-slate-400 flex items-center justify-between">
                            <span>solution.cpp</span>
                            <span className="text-[10px] text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">Secure Docker Sandbox</span>
                        </div>
                        <textarea 
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            onKeyDown={(e) => {
                                const start = e.target.selectionStart;
                                const end = e.target.selectionEnd;

                                if (e.key === 'Tab') {
                                    e.preventDefault();
                                    const newCode = code.substring(0, start) + "    " + code.substring(end);
                                    setCode(newCode);
                                    setTimeout(() => {
                                        e.target.selectionStart = e.target.selectionEnd = start + 4;
                                    }, 0);
                                } else if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const lastNewline = code.lastIndexOf('\n', start - 1);
                                    const currentLine = code.substring(lastNewline + 1, start);
                                    const match = currentLine.match(/^(\s*)/);
                                    const indent = match ? match[1] : '';
                                    
                                    const trimmedLine = currentLine.trim();
                                    const extraIndent = trimmedLine.endsWith('{') ? '    ' : '';
                                    
                                    const insertText = '\n' + indent + extraIndent;
                                    const newCode = code.substring(0, start) + insertText + code.substring(end);
                                    setCode(newCode);
                                    
                                    const newCursorPos = start + insertText.length;
                                    setTimeout(() => {
                                        e.target.selectionStart = e.target.selectionEnd = newCursorPos;
                                    }, 0);
                                }
                            }}
                            className="w-full flex-1 bg-transparent p-4 font-mono text-sm text-cyan-100 resize-none focus:outline-none leading-relaxed"
                            spellCheck="false"
                        />
                    </div>

                    {/* Bottom Console / Result Panel */}
                    <div className="h-40 bg-[#0d1322] border border-slate-800 rounded-xl p-4 flex flex-col shadow-xl overflow-y-auto">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Execution Result</span>
                            
                            {status === 'ACCEPTED' && (
                                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-bold">
                                    ACCEPTED ✓
                                </span>
                            )}
                            {(status === 'WRONG_ANSWER' || status === 'COMPILE_ERROR' || status === 'TIME_LIMIT_EXCEEDED' || status === 'MEMORY_LIMIT_EXCEEDED' || status === 'ERROR') && (
                                <span className="bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs px-2.5 py-0.5 rounded-full font-bold">
                                    {status.replace('_', ' ')} ✕
                                </span>
                            )}
                            {(status === 'PENDING' || status === 'PROCESSING') && (
                                <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs px-2.5 py-0.5 rounded-full font-bold animate-pulse">
                                    RUNNING...
                                </span>
                            )}
                        </div>

                        <div className="flex-1 bg-[#070a12] rounded-lg p-3 font-mono text-xs border border-slate-800/80 overflow-y-auto">
                            {status === 'IDLE' && <span className="text-slate-600">Click "Run & Submit" to test your solution against hidden judge cases.</span>}
                            {outputData?.output && <pre className="text-emerald-300">Output: {outputData.output}</pre>}
                            {outputData?.error_message && <pre className="text-rose-400 whitespace-pre-wrap">{outputData.error_message}</pre>}
                            {status === 'PROCESSING' && <span className="text-amber-300">Evaluating test cases inside isolated Docker container...</span>}
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
}