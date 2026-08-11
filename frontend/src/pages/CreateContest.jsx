import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateContest() {
    const navigate = useNavigate();
    const [availableProblems, setAvailableProblems] = useState([]);
    
    // Contest Form State
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [isPublic, setIsPublic] = useState(true);
    const [selectedProblems, setSelectedProblems] = useState([]);
    
    // New Custom Problem Inline Form State
    const [showNewProblemModal, setShowNewProblemModal] = useState(false);
    const [newProbTitle, setNewProbTitle] = useState('');
    const [newProbDesc, setNewProbDesc] = useState('');
    const [newProbDiff, setNewProbDiff] = useState('Medium');
    const [newProbConstraints, setNewProbConstraints] = useState('');
    
    // Test Cases State for Custom Problem
    const [testCases, setTestCases] = useState([{ input: '', output: '', is_hidden: false }]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProblems();
    }, [navigate]);

    const fetchProblems = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/problems', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setAvailableProblems(data.problems);
            }
        } catch (err) {
            console.error("Error fetching problems:", err);
        }
    };

    const toggleProblem = (problemId) => {
        setSelectedProblems(prev => 
            prev.includes(problemId) 
                ? prev.filter(id => id !== problemId) 
                : [...prev, problemId]
        );
    };

    // Test Case Handlers
    const handleAddTestCase = () => {
        setTestCases(prev => [...prev, { input: '', output: '', is_hidden: false }]);
    };

    const handleRemoveTestCase = (index) => {
        setTestCases(testCases.filter((_, i) => i !== index));
    };

    const handleTestCaseChange = (index, field, value) => {
        const updated = [...testCases];
        updated[index][field] = value;
        setTestCases(updated);
    };

    // Handle creating a brand new problem on the fly
    const handleCreateCustomProblem = async (e) => {
        e.preventDefault();
        if (!newProbTitle || !newProbDesc) {
            alert('Please provide a title and description for the problem.');
            return;
        }

        if (testCases.length === 0 || testCases.some(tc => !tc.input || !tc.output)) {
            alert('Please provide input and expected output for all test cases.');
            return;
        }

        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:5000/api/problems', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: newProbTitle,
                    description: newProbDesc,
                    difficulty: newProbDiff,
                    constraints: newProbConstraints,
                    test_cases: testCases
                })
            });
            const data = await response.json();
            if (data.success) {
                // Refresh list and auto-select the newly created problem
                await fetchProblems();
                setSelectedProblems(prev => [...prev, data.problemId]);
                
                // Reset form & close
                setNewProbTitle('');
                setNewProbDesc('');
                setNewProbConstraints('');
                setTestCases([{ input: '', output: '', is_hidden: false }]);
                setShowNewProblemModal(false);
            } else {
                alert(data.message || 'Failed to create custom problem');
            }
        } catch (err) {
            console.error(err);
            alert('Error creating custom problem');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!title || !startTime || !endTime || selectedProblems.length === 0) {
            setError('Please fill all required fields and select at least one problem.');
            return;
        }

        if (new Date(startTime) >= new Date(endTime)) {
            setError('End time must be after start time.');
            return;
        }

        setLoading(true);
        const token = localStorage.getItem('token');
        const formattedProblems = selectedProblems.map(id => ({ problem_id: id, points: 100 }));

        try {
            const response = await fetch('http://localhost:5000/api/contests/create', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title,
                    description,
                    start_time: startTime,
                    end_time: endTime,
                    is_public: isPublic,
                    problems: formattedProblems
                })
            });

            const data = await response.json();

            if (data.success) {
                if (!isPublic) {
                    alert(`Contest Created! Important: Your private invite code is ${data.inviteCode}.`);
                }
                navigate('/contests');
            } else {
                setError(data.message || 'Failed to create contest');
            }
        } catch (err) {
            console.error(err);
            setError('Server error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#090d16] text-slate-200 p-6 md:p-10 font-sans">
            <div className="max-w-4xl mx-auto space-y-6">
                
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-6">
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight text-white">
                            Host a <span className="text-purple-400">Contest</span>
                        </h2>
                        <p className="text-sm text-slate-400 mt-1">Configure an arena and select algorithmic challenges.</p>
                    </div>
                    <button 
                        onClick={() => navigate('/contests')}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-lg transition-colors border border-slate-700"
                    >
                        Cancel
                    </button>
                </div>

                {/* Error Alert */}
                {error && (
                    <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-xl text-sm font-medium">
                        {error}
                    </div>
                )}

                {/* Main Form Card */}
                <form onSubmit={handleSubmit} className="bg-[#0d1322] border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl space-y-6">
                    
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Contest Title</label>
                        <input 
                            type="text" 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)} 
                            placeholder="e.g., Weekend Showdown #1"
                            className="w-full bg-[#090d16] border border-slate-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Description (Optional)</label>
                        <textarea 
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)} 
                            placeholder="Rules, theme, or general info..."
                            rows="3"
                            className="w-full bg-[#090d16] border border-slate-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all resize-y"
                        />
                    </div>

                    {/* Timeline Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">Start Time</label>
                            <input 
                                type="datetime-local" 
                                value={startTime} 
                                onChange={(e) => setStartTime(e.target.value)} 
                                className="w-full bg-[#090d16] border border-slate-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">End Time</label>
                            <input 
                                type="datetime-local" 
                                value={endTime} 
                                onChange={(e) => setEndTime(e.target.value)} 
                                className="w-full bg-[#090d16] border border-slate-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all"
                            />
                        </div>
                    </div>

                    {/* Visibility Settings */}
                    <div className="bg-[#090d16] border border-slate-800 p-4 rounded-xl">
                        <label className="flex items-center gap-3 cursor-pointer select-none">
                            <input 
                                type="checkbox" 
                                checked={isPublic} 
                                onChange={(e) => setIsPublic(e.target.checked)} 
                                className="w-5 h-5 rounded bg-[#0d1322] border-slate-700 text-purple-500 focus:ring-purple-500 focus:ring-offset-0 transition-all"
                            />
                            <span className="text-sm font-bold text-slate-200">Public Contest</span>
                        </label>
                        <p className="text-xs text-slate-500 mt-1 ml-8">Private contests will generate a shareable invite code.</p>
                    </div>

                    {/* Problem Selection & Creation Section */}
                    <div className="pt-4 border-t border-slate-800/80">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-4 mb-4 gap-4">
                            <div>
                                <h3 className="text-lg font-bold text-white">
                                    Select Problems
                                </h3>
                                <p className="text-xs text-slate-400">{selectedProblems.length} problem(s) currently selected</p>
                            </div>
                            <button 
                                type="button"
                                onClick={() => setShowNewProblemModal(!showNewProblemModal)}
                                className="px-4 py-2 bg-cyan-600/20 text-cyan-400 hover:bg-cyan-600 hover:text-white border border-cyan-500/30 rounded-lg text-sm font-bold transition-all whitespace-nowrap"
                            >
                                {showNewProblemModal ? 'Cancel Custom Problem' : '+ Create Custom Problem'}
                            </button>
                        </div>

                        {/* Inline Form to Create Custom Problem */}
                        {showNewProblemModal && (
                            <div className="bg-[#090d16] border border-cyan-900/50 rounded-xl p-5 mb-6 space-y-4 shadow-inner relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
                                <h4 className="text-sm font-bold text-cyan-400 mb-2">Author New Problem</h4>
                                
                                <div>
                                    <input 
                                        type="text" 
                                        placeholder="Problem Title" 
                                        value={newProbTitle} 
                                        onChange={e => setNewProbTitle(e.target.value)}
                                        className="w-full bg-[#0d1322] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2 text-sm text-slate-200 outline-none transition-all"
                                    />
                                </div>
                                
                                <div>
                                    <textarea 
                                        placeholder="Problem Description & Statement (Markdown supported)" 
                                        rows="3" 
                                        value={newProbDesc} 
                                        onChange={e => setNewProbDesc(e.target.value)}
                                        className="w-full bg-[#0d1322] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2 text-sm text-slate-200 outline-none transition-all font-mono"
                                    />
                                </div>
                                
                                <div className="flex flex-col md:flex-row gap-4">
                                    <select 
                                        value={newProbDiff} 
                                        onChange={e => setNewProbDiff(e.target.value)} 
                                        className="bg-[#0d1322] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2 text-sm text-slate-200 outline-none transition-all cursor-pointer"
                                    >
                                        <option value="Easy">Easy</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Hard">Hard</option>
                                    </select>
                                    <input 
                                        type="text" 
                                        placeholder="Constraints (e.g. 1 <= n <= 10^5)" 
                                        value={newProbConstraints} 
                                        onChange={e => setNewProbConstraints(e.target.value)}
                                        className="flex-1 bg-[#0d1322] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2 text-sm text-slate-200 outline-none transition-all font-mono"
                                    />
                                </div>

                                {/* Test Cases Builder */}
                                <div className="border-t border-slate-800 pt-4 mt-2">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Test Cases</span>
                                        <button 
                                            type="button" 
                                            onClick={handleAddTestCase} 
                                            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold transition-colors"
                                        >
                                            + Add Case
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        {testCases.map((tc, index) => (
                                            <div key={index} className="bg-[#0d1322] p-3 rounded-lg border border-slate-800">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-xs font-semibold text-cyan-600">Case #{index + 1}</span>
                                                    {testCases.length > 1 && (
                                                        <button 
                                                            type="button" 
                                                            onClick={() => handleRemoveTestCase(index)} 
                                                            className="text-rose-500 hover:text-rose-400 text-xs font-bold transition-colors"
                                                        >
                                                            ✕ Remove
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="flex flex-col md:flex-row gap-3 mb-3">
                                                    <textarea 
                                                        placeholder="Input" 
                                                        rows="2" 
                                                        value={tc.input} 
                                                        onChange={e => handleTestCaseChange(index, 'input', e.target.value)} 
                                                        className="flex-1 bg-[#090d16] border border-slate-700 rounded p-2 text-xs text-slate-300 font-mono focus:border-cyan-500 outline-none resize-none"
                                                    />
                                                    <textarea 
                                                        placeholder="Expected Output" 
                                                        rows="2" 
                                                        value={tc.output} 
                                                        onChange={e => handleTestCaseChange(index, 'output', e.target.value)} 
                                                        className="flex-1 bg-[#090d16] border border-slate-700 rounded p-2 text-xs text-slate-300 font-mono focus:border-cyan-500 outline-none resize-none"
                                                    />
                                                </div>
                                                <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer w-max">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={tc.is_hidden} 
                                                        onChange={e => handleTestCaseChange(index, 'is_hidden', e.target.checked)} 
                                                        className="rounded bg-[#090d16] border-slate-700 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0"
                                                    />
                                                    Hidden Test Case (Output hidden from user)
                                                </label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <button 
                                    type="button" 
                                    onClick={handleCreateCustomProblem}
                                    className="w-full py-2.5 mt-2 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold rounded-lg transition-all"
                                >
                                    Save & Add to Contest
                                </button>
                            </div>
                        )}
                        
                        {/* Problem Database List */}
                        <div className="max-h-72 overflow-y-auto bg-[#090d16] p-2 rounded-xl border border-slate-800 custom-scrollbar space-y-1">
                            {availableProblems.length > 0 ? availableProblems.map(prob => (
                                <label 
                                    key={prob.id} 
                                    className={`flex items-center gap-4 p-3 rounded-lg cursor-pointer transition-colors border border-transparent ${
                                        selectedProblems.includes(prob.id) 
                                            ? 'bg-purple-900/20 border-purple-900/50' 
                                            : 'hover:bg-slate-800/50 border-b-slate-800/50 last:border-b-transparent'
                                    }`}
                                >
                                    <input 
                                        type="checkbox"
                                        checked={selectedProblems.includes(prob.id)}
                                        onChange={() => toggleProblem(prob.id)}
                                        className="w-4 h-4 rounded bg-[#0d1322] border-slate-700 text-purple-500 focus:ring-purple-500 focus:ring-offset-0 transition-all"
                                    />
                                    <div className="flex flex-1 justify-between items-center">
                                        <span className={`text-sm font-medium ${selectedProblems.includes(prob.id) ? 'text-purple-300' : 'text-slate-300'}`}>
                                            <span className="text-slate-500 mr-2">#{prob.id}</span>
                                            {prob.title}
                                        </span>
                                        <span className={`text-xs px-2.5 py-1 rounded-md font-semibold border ${
                                            prob.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                                            prob.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                                            'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                        }`}>
                                            {prob.difficulty}
                                        </span>
                                    </div>
                                </label>
                            )) : (
                                <div className="p-8 text-center text-sm text-slate-500 font-medium">
                                    No problems available in the database.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4 border-t border-slate-800">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-purple-500/20 transition-all disabled:opacity-50 tracking-wide uppercase"
                        >
                            {loading ? 'Configuring Arena...' : 'Launch Contest'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}