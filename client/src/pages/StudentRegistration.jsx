import React, { useState } from 'react';
import { User, BookOpen, GraduationCap, Award, Lock } from 'lucide-react';
const StudentRegistration = () => {
    const [formData, setFormData] = useState({ name: '', usn: '', branch: '', cgpa: '',password:'' });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            const response = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/students/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                setStatus({ type: 'success', message: data.message });
                setFormData({ name: '', usn: '', branch: '', cgpa: '' ,password:''});
            } else {
                setStatus({ type: 'error', message: data.error || 'Registration failed' });
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'Network error. Is the server running?' });
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
                    Student Portal
                </h2>
                <p className="mt-2 text-center text-sm text-slate-600">
                    Register for the Smart Campus Recruitment System
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 to-indigo-500"></div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-slate-400" />
                                </div>
                                <input id="name" name="name" type="text" required value={formData.name} onChange={handleChange}
                                    className="pl-10 block w-full border-slate-300 rounded-lg py-2.5 bg-slate-50 border focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors" placeholder="John Doe" />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="usn" className="block text-sm font-medium text-slate-700">University Serial Number (USN)</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <BookOpen className="h-5 w-5 text-slate-400" />
                                </div>
                                <input id="usn" name="usn" type="text" required value={formData.usn} onChange={handleChange}
                                    className="pl-10 block w-full border-slate-300 rounded-lg py-2.5 bg-slate-50 border focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors" placeholder="1XX20XX000" />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="branch" className="block text-sm font-medium text-slate-700">Branch</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <GraduationCap className="h-5 w-5 text-slate-400" />
                                </div>
                                <select id="branch" name="branch" required value={formData.branch} onChange={handleChange}
                                    className="pl-10 block w-full border-slate-300 rounded-lg py-2.5 bg-slate-50 border focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors text-slate-700">
                                    <option value="" disabled>Select your branch</option>
                                    <option value="Computer Science (CSE)">Computer Science (CSE)</option>
                                    <option value="Information Science (ISE)">Information Science (ISE)</option>
                                    <option value="Electronics & Communication (ECE)">Electronics & Communication (ECE)</option>
                                    <option value="Mechanical (MECH)">Mechanical (MECH)</option>
                                    <option value="Civil">Civil</option>
                                    <option value="Electrical">Electrical</option>
                                    <option value="Chemical">Chemical</option>
                                    <option value="AIML">AIML</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="cgpa" className="block text-sm font-medium text-slate-700">Current CGPA</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Award className="h-5 w-5 text-slate-400" />
                                </div>
                                <input id="cgpa" name="cgpa" type="number" step="0.01" min="0" max="10" required value={formData.cgpa} onChange={handleChange}
                                    className="pl-10 block w-full border-slate-300 rounded-lg py-2.5 bg-slate-50 border focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors" placeholder="8.5" />
                            </div>
                        </div>
                        <div>
    <label htmlFor="password" className="block text-sm font-medium text-slate-700">
        Password
    </label>

    <div className="mt-1 relative rounded-md shadow-sm">
        <input
            id="password"
            name="password"
            type="password"
            required
            value={formData.password}
            onChange={handleChange}
            className="block w-full border-slate-300 rounded-lg py-2.5 px-4 bg-slate-50 border focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
            placeholder="Enter password"
        />
    </div>
</div>
                        {status.message && (
                            <div className={`p-3 rounded-lg text-sm font-medium ${status.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-green-50 text-green-800 border border-green-200'}`}>
                                {status.message}
                            </div>
                        )}

                        <div>
                            <button type="submit" disabled={loading}
                                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-200 cursor-pointer">
                                {loading ? 'Registering...' : 'Register Student'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default StudentRegistration;
