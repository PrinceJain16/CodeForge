import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Register() {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        try {
            const response = await fetch(`${API_BASE}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, username, password })
            });
            
            const data = await response.json();
            
            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                navigate('/problems');
            } else {
                setError(data.message || 'Registration failed');
            }
        } catch (err) {
            console.error("Registration failed:", err);
            setError("Unable to reach CodeForge server. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#090d16] text-slate-200 flex flex-col justify-center items-center px-4 font-sans">
            
            {/* Card Container */}
            <div className="w-full max-w-md bg-[#0d1322] border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-indigo-600"></div>

                {/* Brand Logo Header */}
                <div className="flex items-center justify-center space-x-3 mb-6">
                    <div className="bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black px-3.5 py-1.5 rounded-xl tracking-wider shadow-lg shadow-cyan-500/20 text-xl">
                        CF
                    </div>
                    <span className="text-2xl font-bold tracking-tight text-white">
                        Code<span className="text-cyan-400">Forge</span>
                    </span>
                </div>

                <div className="text-center mb-6">
                    <h2 className="text-xl font-extrabold text-white">Join CodeForge</h2>
                    <p className="text-slate-400 text-xs mt-1">Create an account to start coding</p>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-2.5 rounded-lg text-xs font-semibold mb-5 text-center animate-shake">
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">Username</label>
                        <input 
                            type="text" 
                            placeholder="coder123" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required 
                            className="w-full bg-[#131b2e] border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
                        <input 
                            type="email" 
                            placeholder="user@domain.com" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required 
                            className="w-full bg-[#131b2e] border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">Password</label>
                        <input 
                            type="password" 
                            placeholder="••••••••" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required 
                            className="w-full bg-[#131b2e] border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold py-3 rounded-xl shadow-md shadow-cyan-500/20 transition-all disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer mt-2"
                    >
                        {loading && (
                            <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        )}
                        <span>{loading ? 'Creating Account...' : 'Register'}</span>
                    </button>
                </form>

                {/* Footer Switch Link */}
                <div className="mt-6 text-center text-xs text-slate-400">
                    Already have an account?{' '}
                    <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
                        Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
}