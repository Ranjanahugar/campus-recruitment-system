import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';

const HRLogin = () => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        if (password === 'Placement@2026') {
            localStorage.setItem('isHR', 'true');
            navigate('/hr-dashboard');
        } else {
            setError('Invalid passcode. Please try again.');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="absolute top-8 left-8">
                <Link to="/" className="text-slate-500 hover:text-blue-600 flex items-center gap-2 transition-colors font-medium">
                    <ArrowLeft className="w-5 h-5"/> Back to Home
                </Link>
            </div>
            
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 max-w-md w-full">
                <div className="flex justify-center mb-6">
                    <div className="bg-slate-100 p-4 rounded-full">
                        <Lock className="w-8 h-8 text-slate-800" />
                    </div>
                </div>
                
                <h2 className="text-2xl font-extrabold text-center text-slate-900 mb-2">HR Portal Access</h2>
                <p className="text-center text-slate-500 mb-8 text-sm">Please enter the administrative passcode to continue.</p>
                
                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Passcode</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-slate-400"
                            placeholder="Enter HR Passcode"
                            required
                        />
                        {error && <p className="text-red-500 text-sm mt-2 font-medium">{error}</p>}
                    </div>
                    
                    <button 
                        type="submit" 
                        className="w-full bg-slate-900 text-white py-3 rounded-xl hover:bg-slate-800 transition-colors font-semibold shadow-md active:scale-[0.98]"
                    >
                        Access Dashboard
                    </button>
                </form>
            </div>
        </div>
    );
};

export default HRLogin;
