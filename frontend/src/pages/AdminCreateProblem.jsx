import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminCreateProblem() {
    const navigate = useNavigate();
    
    const [isAdmin, setIsAdmin] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [difficulty, setDifficulty] = useState('Easy');
    const [constraints, setConstraints] = useState('');
    const [testCases, setTestCases] = useState([{ input: '', expected_output: '', is_sample: true }]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.role === 'admin') {
                    setIsAdmin(true);
                }
            } catch (e) {
                console.error("Failed to parse user session", e);
            }
        }
        setCheckingAuth(false);
    }, []);

    const handleAddTestCase = () => {
        setTestCases([...testCases, { input: '', expected_output: '', is_sample: false }]);
    };

    const handleTestCaseChange = (index, field, value) => {
        const updated = [...testCases];
        updated[index][field] = value;
        setTestCases(updated);
    };

    const handleRemoveTestCase = (index) => {
        setTestCases(testCases.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);

        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/problems', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    description,
                    difficulty,
                    constraints,
                    testCases
                })
            });

            const data = await response.json();

            if (data.success) {
                setSuccessMessage('Problem created successfully!');
                setTitle('');
                setDescription('');
                setConstraints('');
                setTestCases([{ input: '', expected_output: '', is_sample: true }]);
            } else {
                setError(data.message || 'Failed to create problem.');
            }
        } catch (err) {
            console.error('Error submitting problem:', err);
            setError('Server error while creating problem.');
        } finally {
            setLoading(false);
        }
    };

    if (checkingAuth) {
        return (
            <div className="min-h-screen bg-[#090d16] flex items-center justify-center font-sans">
                <div className="text-cyan-400 font-mono text-lg animate-pulse">Verifying permissions...</div>
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div className="min-h-screen bg-[#090d16] flex items-center justify-center p-6 font-sans text-slate-200">
                <div className="max-w-md w-full bg-[#0d1322] border border-rose-500/20 rounded-2xl p-8 text-center shadow-2xl space-y-4">
                    <div className="inline-flex p-3 rounded-full bg-rose-500/10 text-rose-400 mb-2">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-white">Access Denied</h1>
                    <p className="text-sm text-slate-400">You do not have administrative privileges to view or create problems on this platform.</p>
                    <button 
                        onClick={() => navigate('/problems')}
                        className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg transition-colors border border-slate-700 text-sm"
                    >
                        Return to Catalog
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#090d16] text-slate-200 p-6 md:p-10 font-sans">
            <div className="max-w-4xl mx-auto space-y-6">
                
                {/* Navigation Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-6">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-white">
                            Create New <span className="text-cyan-400">Problem</span>
                        </h1>
                        <p className="text-sm text-slate-400 mt-1">Add a new algorithmic challenge to the problem catalog.</p>
                    </div>
                    <button 
                        onClick={() => navigate('/problems')}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-lg transition-colors border border-slate-700 flex items-center gap-2"
                    >
                        &larr; Back to Catalog
                    </button>
                </div>

                {/* Status Alerts */}
                {error && (
                    <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-xl text-sm font-medium">
                        {error}
                    </div>
                )}
                {successMessage && (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl text-sm font-medium">
                        {successMessage}
                    </div>
                )}

                {/* Form Card */}
                <form onSubmit={handleSubmit} className="bg-[#0d1322] border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl space-y-6">
                    
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Problem Title</label>
                        <input 
                            type="text" 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)} 
                            required 
                            placeholder="e.g. Two Sum"
                            className="w-full bg-[#090d16] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all"
                        />
                    </div>

                    {/* Difficulty & Constraints Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">Difficulty</label>
                            <select 
                                value={difficulty} 
                                onChange={(e) => setDifficulty(e.target.value)}
                                className="w-full bg-[#090d16] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all cursor-pointer"
                            >
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">Constraints</label>
                            <input 
                                type="text" 
                                value={constraints} 
                                onChange={(e) => setConstraints(e.target.value)} 
                                placeholder="e.g. 1 <= nums.length <= 10^4"
                                className="w-full bg-[#090d16] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Problem Description (Markdown Supported)</label>
                        <textarea 
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)} 
                            required 
                            rows={6}
                            placeholder="Explain the problem statement, inputs, outputs, and edge cases clearly..."
                            className="w-full bg-[#090d16] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all font-mono"
                        />
                    </div>

                    {/* Test Cases Section */}
                    <div className="space-y-4 border-t border-slate-800/80 pt-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-base font-bold text-slate-200">Test Cases</h3>
                                <p className="text-xs text-slate-400">Add test cases for validation and sample execution.</p>
                            </div>
                            <button 
                                type="button" 
                                onClick={handleAddTestCase}
                                className="px-3 py-1.5 bg-cyan-600/20 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-600 hover:text-white rounded-lg text-xs font-bold transition-all"
                            >
                                + Add Test Case
                            </button>
                        </div>

                        <div className="space-y-3">
                            {testCases.map((tc, index) => (
                                <div key={index} className="bg-[#090d16] border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center gap-3">
                                    <textarea 
                                        placeholder="Input" 
                                        value={tc.input} 
                                        onChange={(e) => handleTestCaseChange(index, 'input', e.target.value)}
                                        rows={2}
                                        className="flex-1 w-full bg-[#0d1322] border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500 transition-all resize-none"
                                    />
                                    <textarea 
                                        placeholder="Expected Output" 
                                        value={tc.expected_output} 
                                        onChange={(e) => handleTestCaseChange(index, 'expected_output', e.target.value)}
                                        rows={2}
                                        className="flex-1 w-full bg-[#0d1322] border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500 transition-all resize-none"
                                    />
                                    
                                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
                                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-400 cursor-pointer select-none">
                                            <input 
                                                type="checkbox" 
                                                checked={tc.is_sample} 
                                                onChange={(e) => handleTestCaseChange(index, 'is_sample', e.target.checked)}
                                                className="rounded bg-[#0d1322] border-slate-700 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0"
                                            />
                                            Sample
                                        </label>

                                        {testCases.length > 1 && (
                                            <button 
                                                type="button" 
                                                onClick={() => handleRemoveTestCase(index)}
                                                className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                                                title="Remove test case"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4 border-t border-slate-800/80">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 text-sm tracking-wide"
                        >
                            {loading ? 'Publishing Problem...' : 'Publish Problem'}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
}