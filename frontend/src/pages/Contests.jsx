import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Contests() {
    const [publicContests, setPublicContests] = useState([]);
    const [myContests, setMyContests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [inviteCode, setInviteCode] = useState('');
    
    const navigate = useNavigate();

    useEffect(() => {
        const fetchContests = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
    // Fetch public contests
                const pubRes = await fetch('http://localhost:5000/api/contests', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (pubRes.ok) {
                    const pubData = await pubRes.json();
                    if (pubData.success) setPublicContests(pubData.contests);
                } else {
                    console.error("Public contests fetch failed with status:", pubRes.status);
                }

                // Fetch user's hosted contests
                const myRes = await fetch('http://localhost:5000/api/contests/my-hosted', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (myRes.ok) {
                    const myData = await myRes.json();
                    if (myData.success) setMyContests(myData.contests);
                } else {
                    console.error("Hosted contests fetch failed with status:", myRes.status);
                }
            } catch (error) {
                console.error("Error fetching contests:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchContests();
    }, [navigate]);

    const handleJoinPrivate = () => {
        if (!inviteCode.trim()) return alert("Please enter an invite code.");
        navigate(`/contests/private/${inviteCode}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#090d16] flex items-center justify-center font-sans">
                <div className="text-cyan-400 font-mono text-lg animate-pulse">Loading Arena...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#090d16] text-slate-200 p-6 md:p-10 font-sans">
            <div className="max-w-6xl mx-auto space-y-8">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-1">
                            Competitive <span className="text-cyan-400">Arena</span>
                        </h1>
                        <p className="text-sm text-slate-400">Compete with friends, climb the ranks, or host your own battles.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => navigate('/problems')} 
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-lg transition-colors flex items-center"
                        >
                            &larr; Back to Practice
                        </button>
                        <button 
                            onClick={() => navigate('/contests/create')} 
                            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold rounded-lg shadow-lg shadow-purple-500/20 transition-all flex items-center"
                        >
                            + Host Contest
                        </button>
                    </div>
                </div>

                {/* Join Private Contest */}
                <div className="bg-[#0d1322] border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col md:flex-row items-center gap-4">
                    <span className="font-bold text-slate-300 whitespace-nowrap">Join Private Contest:</span>
                    <input 
                        type="text" 
                        placeholder="Enter 6-digit Invite Code" 
                        value={inviteCode} 
                        onChange={(e) => setInviteCode(e.target.value)}
                        className="flex-1 bg-[#090d16] border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-2.5 text-slate-200 outline-none text-sm transition-all"
                    />
                    <button 
                        onClick={handleJoinPrivate} 
                        className="w-full md:w-auto px-8 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-all shadow-lg shadow-cyan-500/20"
                    >
                        Join
                    </button>
                </div>

                {/* My Hosted Contests */}
                {myContests.length > 0 && (
                    <div className="bg-[#0d1322] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                        <div className="px-6 py-4 border-b border-slate-800 bg-[#121929]">
                            <h3 className="font-bold text-purple-400">My Hosted Contests</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-[#090d16] text-slate-400 text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold">Contest Name</th>
                                        <th className="px-6 py-3 font-semibold">Start Time</th>
                                        <th className="px-6 py-3 font-semibold">Visibility / Code</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm divide-y divide-slate-800/50">
                                    {myContests.map(c => (
                                        <tr key={c.id} className="hover:bg-[#131b2e]/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-slate-200">
                                                {c.title || c.name || 'Unnamed Contest'}
                                            </td>
                                            <td className="px-6 py-4 text-slate-400">
                                                {new Date(c.start_time).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                {!c.is_public ? (
                                                    <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-mono text-xs font-bold">
                                                        Code: {c.invite_code}
                                                    </span>
                                                ) : (
                                                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold text-xs">
                                                        Public
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Public Contests Table */}
                <div className="bg-[#0d1322] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                    <div className="px-6 py-4 border-b border-slate-800 bg-[#121929]">
                        <h3 className="font-bold text-cyan-400">Upcoming & Active Contests</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-[#090d16] text-slate-400 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-3 font-semibold">Contest Name</th>
                                    <th className="px-6 py-3 font-semibold">Start Time</th>
                                    <th className="px-6 py-3 font-semibold text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm divide-y divide-slate-800/50">
                                {publicContests.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-8 text-center text-slate-500 font-mono">
                                            No public contests available at the moment.
                                        </td>
                                    </tr>
                                ) : (
                                    publicContests.map(c => (
                                        <tr key={c.id} className="hover:bg-[#131b2e]/50 transition-colors">
                                            <td 
                                                className="px-6 py-4 font-bold text-cyan-400 cursor-pointer hover:text-cyan-300 transition-colors" 
                                                onClick={() => navigate(`/contests/${c.id}`)}
                                            >
                                                {c.title || c.name || 'Unnamed Contest'}
                                            </td>
                                            <td className="px-6 py-4 text-slate-400">
                                                {new Date(c.start_time).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => navigate(`/contests/${c.id}`)}
                                                    className="px-4 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded text-xs font-bold transition-all"
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}