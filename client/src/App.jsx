import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import StudentRegistration from './pages/StudentRegistration';
import HRDashboard from './pages/HRDashboard';
import JobBoard from './pages/JobBoard';
import HRLogin from './pages/HRLogin';
import ProtectedRoute from './components/ProtectedRoute';
import { FileEdit, Briefcase, Users } from 'lucide-react';

function HomePage() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
            <header className="bg-white shadow-sm p-4 border-b border-slate-200">
                <h1 className="text-2xl font-bold text-blue-600 tracking-tight">Smart Campus Recruitment</h1>
            </header>
            <main className="flex-grow p-8 flex flex-col items-center justify-center">
                <div className="bg-white p-10 rounded-3xl shadow-lg border border-slate-100 max-w-4xl w-full text-center hover:shadow-xl transition-shadow duration-300">
                    <h2 className="text-4xl font-extrabold mb-4 text-slate-900 tracking-tight">Welcome to CRS</h2>
                    <p className="text-slate-500 mb-10 text-lg max-w-2xl mx-auto">Select a portal to continue to your dashboard. Students can register or view jobs, while HR can manage candidates.</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* Student Register Card */}
                        <Link to="/student/register" className="group block p-8 bg-white rounded-2xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:bg-blue-600 transition-colors">
                                <FileEdit className="h-6 w-6 text-blue-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Student Register</h3>
                            <p className="text-slate-500 text-sm">Create your profile to start applying for top companies.</p>
                        </Link>

                        {/* Job Board Card */}
                        <Link to="/jobs" className="group block p-8 bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="bg-indigo-100 w-12 h-12 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:bg-indigo-600 transition-colors">
                                <Briefcase className="h-6 w-6 text-indigo-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Job Board</h3>
                            <p className="text-slate-500 text-sm">Browse open roles and apply with a single click.</p>
                        </Link>

                        {/* HR Portal Card */}
                        <Link to="/hr-login" className="group block p-8 bg-white rounded-2xl border border-slate-200 hover:border-slate-800 hover:bg-slate-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-600 to-slate-900 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="bg-slate-200 w-12 h-12 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:bg-slate-800 transition-colors">
                                <Users className="h-6 w-6 text-slate-700 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">HR Portal</h3>
                            <p className="text-slate-500 text-sm">Manage job posts and view the student candidate directory.</p>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/student/register" element={<StudentRegistration />} />
                <Route path="/jobs" element={<JobBoard />} />
                <Route path="/hr-login" element={<HRLogin />} />
                <Route path="/hr-dashboard" element={<ProtectedRoute><HRDashboard /></ProtectedRoute>} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
