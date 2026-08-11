import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function ContestDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [contest, setContest] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
    const fetchContestDetails = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/contests/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            if (data.success) {
                setContest(data.contest);
            } else {
                console.error("Backend Error:", data.message);
            }
        } catch (err) {
            console.error("Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    fetchContestDetails();
}, [id]);

    const handleRegister = async () => {
        alert("Registered! You can now access the problems.");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#090d16] flex items-center justify-center font-sans">
                <div className="text-cyan-400 font-mono text-lg animate-pulse">Loading Contest Details...</div>
            </div>
        );
    }

    if (!contest) {
        return (
            <div className="min-h-screen bg-[#090d16] flex items-center justify-center p-6 font-sans text-slate-200">
                <div className="max-w-md w-full bg-[#0d1322] border border-slate-800 rounded-2xl p-8 text-center shadow-2xl space-y-4">
                    <h1 className="text-2xl font-bold text-white">Contest Not Found</h1>
                    <p className="text-sm text-slate-400">The contest you are looking for does not exist or has ended.</p>
                    <button 
                        onClick={() => navigate('/contests')}
                        className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-all text-sm"
                    >
                        Back to Contests
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#090d16] text-slate-200 p-6 md:p-10 font-sans">
            <div className="max-w-4xl mx-auto space-y-6">
                
                {/* Back Link */}
                <button 
                    onClick={() => navigate('/contests')} 
                    className="text-cyan-400 hover:text-cyan-300 text-sm font-semibold transition-colors flex items-center gap-2"
                >
                    &larr; Back to Contests
                </button>

                {/* Main Contest Card */}
                <div className="bg-[#0d1322] border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl space-y-8">
                    
                    {/* Header Info */}
                    <div className="border-b border-slate-800 pb-6 space-y-2">
                        <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold rounded-full">
                                Arena Battle
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                            {contest.title || contest.name}
                        </h1>
                        <p className="text-sm text-slate-400">
                            Hosted by <span className="text-slate-200 font-semibold">{contest.author_username || 'Unknown Admin'}</span>
                        </p>
                    </div>

                    {/* Key Specs Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                            <span className="block text-xs text-slate-400 uppercase font-semibold tracking-wider mb-1">Start Time</span>
                            <span className="text-sm font-bold text-slate-200">
                                {new Date(contest.start_time).toLocaleString()}
                            </span>
                        </div>

                        <div className="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                            <span className="block text-xs text-slate-400 uppercase font-semibold tracking-wider mb-1">End Time</span>
                            <span className="text-sm font-bold text-slate-200">
                                {new Date(contest.end_time).toLocaleString()}
                            </span>
                        </div>

                        <div className="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                            <span className="block text-xs text-slate-400 uppercase font-semibold tracking-wider mb-1">Total Problems</span>
                            <span className="text-lg font-extrabold text-cyan-400">
                                {contest.problem_count || 0}
                            </span>
                        </div>
                    </div>

                    {/* Description & Rules */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Description & Rules</h3>
                        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                            {contest.description || 'No description provided.'}
                        </p>
                    </div>

                    {/* Registration Action */}
                    <div className="pt-4 border-t border-slate-800">
                        <button 
                            onClick={handleRegister}
                            className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-lg rounded-xl shadow-lg shadow-emerald-500/20 transition-all transform active:scale-[0.99]"
                        >
                            Register & Enter Arena
                        </button>
                    </div>

                </div>

            </div>
        </div>
    );
}