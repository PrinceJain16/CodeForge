import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Problems() {
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All');
    
    const navigate = useNavigate();

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.role === 'admin') setIsAdmin(true);
            } catch (e) {
                console.error("Error parsing user data", e);
            }
        }
    }, []);

    useEffect(() => {
        const fetchProblems = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:5000/api/problems?page=${currentPage}&limit=10&difficulty=${selectedDifficulty}&search=${searchQuery}`,
                    {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );
                
                const data = await response.json();
                if (data.success) {
                    setProblems(data.problems);
                    setTotalPages(data.totalPages || 1);
                } else {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    navigate('/login');
                }
            } catch (error) {
                console.error("Error fetching problems:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProblems();
    }, [navigate, currentPage, selectedDifficulty, searchQuery]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#090d16] flex items-center justify-center font-sans">
                <div className="text-cyan-400 font-mono text-lg animate-pulse">Loading Catalog...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#090d16] text-slate-200 p-6 md:p-10 font-sans">
            <div className="max-w-5xl mx-auto space-y-6">
                
                {/* Header Navbar */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-800 pb-6">
                    <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black px-3 py-1 rounded-lg shadow-lg shadow-cyan-500/20 text-xl">CF</div>
                        <h2 className="text-2xl font-bold tracking-tight text-white">Problem Catalog</h2>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        {isAdmin && (
                            <button 
                                onClick={() => navigate('/admin/create')}
                                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-bold rounded-lg transition-colors"
                            >
                                + Create Problem
                            </button>
                        )}
                        <button 
                            onClick={() => navigate('/contests')}
                            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold rounded-lg shadow-lg shadow-purple-500/20 transition-all flex items-center gap-2"
                        >
                            🏆 Contests
                        </button>
                        <button 
                            onClick={handleLogout}
                            className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-sm font-bold rounded-lg transition-all"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <input 
                        type="text" 
                        placeholder="Search problems by title..." 
                        value={searchQuery} 
                        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                        className="flex-1 bg-[#0d1322] border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all shadow-inner"
                    />
                    <select 
                        value={selectedDifficulty} 
                        onChange={(e) => { setSelectedDifficulty(e.target.value); setCurrentPage(1); }}
                        className="bg-[#0d1322] border border-slate-800 text-slate-300 text-sm rounded-lg px-4 py-2.5 outline-none focus:border-cyan-500 cursor-pointer shadow-inner"
                    >
                        <option value="All">All Difficulties</option>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                    </select>
                </div>

                {/* Problems Table */}
                <div className="bg-[#0d1322] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-[#121929] border-b border-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-semibold w-[10%] text-center">Status</th>
                                <th className="px-6 py-4 font-semibold w-[60%]">Title</th>
                                <th className="px-6 py-4 font-semibold w-[30%]">Difficulty</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-800/50">
                            {problems.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="px-6 py-10 text-center text-slate-500 font-mono">
                                        No problems found matching your criteria.
                                    </td>
                                </tr>
                            ) : (
                                problems.map((problem) => (
                                    <tr key={problem.id} className="hover:bg-[#131b2e]/50 transition-colors group">
                                        <td className="px-6 py-4 text-center">
                                            {problem.is_solved ? (
                                                <span className="text-emerald-500 text-lg" title="Solved">☑</span>
                                            ) : (
                                                <span className="text-slate-600">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <Link 
                                                to={`/problem/${problem.id}`} 
                                                className="font-bold text-slate-200 group-hover:text-cyan-400 transition-colors"
                                            >
                                                {problem.id}. {problem.title}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded text-xs font-bold border ${
                                                problem.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                                                problem.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                                                'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                            }`}>
                                                {problem.difficulty}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-6 pt-4">
                        <button 
                            disabled={currentPage === 1} 
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            className="px-4 py-2 bg-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 rounded-lg text-sm font-semibold transition-all"
                        >
                            &larr; Prev
                        </button>
                        <span className="text-sm text-slate-400 font-medium font-mono">
                            Page {currentPage} / {totalPages}
                        </span>
                        <button 
                            disabled={currentPage >= totalPages} 
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            className="px-4 py-2 bg-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 rounded-lg text-sm font-semibold transition-all"
                        >
                            Next &rarr;
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}