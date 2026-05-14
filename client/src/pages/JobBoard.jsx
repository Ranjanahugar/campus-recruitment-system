import React, { useState, useEffect } from 'react';
import { Briefcase, Building, DollarSign, Award, Search, CheckCircle2, ArrowLeft, UserCircle, LogOut, XCircle, Clock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const JobBoard = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Track applied jobs strictly as a Map { jobId: 'Pending' | 'Shortlisted' | 'Rejected' }
    const [appliedJobs, setAppliedJobs] = useState({});

    const [usnInput, setUsnInput] = useState('');
    const [password, setPassword] = useState('');
    const [activeStudent, setActiveStudent] = useState(null);
    const [loginLoading, setLoginLoading] = useState(false);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/jobs');
            if (!res.ok) throw new Error('Failed to fetch jobs');
            const data = await res.json();
            setJobs(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);

    try {
        const res = await fetch(
            `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/login`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usn: usnInput, password: password })
            }
        );

        const data = await res.json();

        if (res.ok) {
            // 1. Save Token
            localStorage.setItem('token', data.token);

            // 2. Fetch Student Profile
            const studentRes = await fetch(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/students/${usnInput.toUpperCase()}`
            );
            const studentData = await studentRes.json();
            setActiveStudent(studentData);

            // 3. ✨ NEW: Fetch the student's previous applications from the database!
            const appsRes = await fetch(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/students/${usnInput.toUpperCase()}/applications`
            );
            const appsData = await appsRes.json();

            // 4. ✨ NEW: Convert the database list into the format your React app needs
            const previouslyApplied = {};
            appsData.forEach(app => {
                // If status exists, use it, otherwise default to 'Pending'
                previouslyApplied[app.jobId] = app.status || 'Pending'; 
            });
            
            // Set the state so the buttons immediately change to Pending/Shortlisted
            setAppliedJobs(previouslyApplied);

            alert("Login successful!");
        } else {
            alert(data.message);
        }
    } catch (err) {
        alert("Login failed");
    }

    setLoginLoading(false);
};
    const handleLogout = () => {
        setActiveStudent(null);
        setUsnInput('');
        setAppliedJobs({});
    };

    const handleApply = async (jobId) => {
    const token = localStorage.getItem('token');

    if (!token) {
        alert("Please login first!");
        return;
    }

    try {
        const res = await fetch(
            (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/apply',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ jobId })
            }
        );

        const data = await res.json();

        if (res.ok) {
            setAppliedJobs({ ...appliedJobs, [jobId]: 'Pending' });
            alert("Applied successfully!"); // Added a success popup!
        } else {
            // WE CHANGED THIS LINE to catch both 'error' and 'message'
            alert("Backend says: " + (data.error || data.message || "Unknown error"));
            
            // This will print the raw error in your browser (Right Click -> Inspect -> Console)
            console.log("FULL BACKEND RESPONSE:", data); 
        }
    } catch (err) {
        console.error("Fetch crashed:", err);
        alert("Network error while trying to apply.");
    }
};

    return (
        <div className="min-h-screen bg-slate-50 font-sans p-8 relative">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Link to="/" className="text-slate-400 hover:text-blue-500 transition-colors">
                                <ArrowLeft className="h-6 w-6" />
                            </Link>
                            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Student Job Portal</h1>
                        </div>
                        <p className="text-slate-500 text-lg">Discover and securely apply for your next career opportunity.</p>
                    </div>

                    <div className="flex gap-4 items-center">
                        {/* Mock Login Form */}
                        {!activeStudent ? (
                            <form onSubmit={handleLogin} className="flex bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <UserCircle className="h-5 w-5 text-slate-400" />
                                    </div>
                                    <input
                                        type="text"
                                        value={usnInput}
                                        onChange={(e) => setUsnInput(e.target.value)}
                                        required
                                        disabled={loginLoading}
                                        className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-48 transition-colors uppercase disabled:opacity-50"
                                        placeholder="Enter valid USN"
                                    />
                                </div>
                                <div className="ml-2">
    <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        disabled={loginLoading}
        className="pl-4 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:opacity-50"
        placeholder="Password"
    />
</div>
                                <button type="submit" disabled={loginLoading} className="ml-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-50">
                                    {loginLoading ? 'Loading...' : 'Connect'}
                                </button>
                            </form>
                        ) : (
                            <div className="flex items-center bg-blue-50 border border-blue-100 p-2 rounded-xl shadow-sm">
                                <div className="flex flex-col px-4 py-1.5 border-r border-blue-200 mr-2">
                                    <span className="text-xs text-blue-500 font-semibold uppercase">{activeStudent.name.split(' ')[0]}</span>
                                    <span className="font-bold text-blue-900 tracking-wide text-sm">{activeStudent.usn}</span>
                                </div>
                                <div className="px-3 flex items-center">
                                    <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-md">CGPA: {typeof activeStudent.cgpa === 'number' ? activeStudent.cgpa.toFixed(2) : activeStudent.cgpa}</span>
                                </div>
                                <button onClick={handleLogout} className="ml-1 bg-white border border-blue-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-blue-700 p-2 rounded-lg transition-colors cursor-pointer" title="Disconnect Session">
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        )}

                        <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 hidden md:flex items-center gap-3">
                            <div className="bg-indigo-100 p-2.5 rounded-lg">
                                <Briefcase className="h-6 w-6 text-indigo-600" />
                            </div>
                            <div className="pr-2">
                                <p className="text-sm font-medium text-slate-500">Live Roles</p>
                                <p className="text-xl font-bold text-slate-800">{jobs.length}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="mb-8 max-w-2xl relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                        type="text"
                        className="pl-12 block w-full border-slate-200 rounded-xl py-4 bg-white shadow-sm border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-700 transition-shadow hover:shadow-md outline-none"
                        placeholder="Search for software engineer, manager, or startups..."
                    />
                </div>

                {/* Job Grid */}
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-pulse flex flex-col items-center">
                            <div className="h-12 w-12 bg-slate-200 rounded-full mb-4"></div>
                            <p className="text-slate-500 font-medium">Loading opportunities...</p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="text-center py-12 bg-red-50 rounded-2xl border border-red-100">
                        <p className="text-red-500 font-medium mb-1">Failed to load jobs.</p>
                        <p className="text-red-400 text-sm">{error}</p>
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900 mb-1">No Jobs Posted Yet</h3>
                        <p className="text-slate-500">Check back later when HR adds new opportunities.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {jobs.map((job) => {
                            const applicationStatus = appliedJobs[job._id];
                            const applied = !!applicationStatus;

                            // Eligibility Logic
                            let isEligible = true;
                            let ineligibilityReason = "";
                            if (activeStudent) {
                                if (Number(activeStudent.cgpa) < Number(job.minCgpa)) {
                                    isEligible = false;
                                    ineligibilityReason = "CGPA too low";
                                }
                            }

                            // Status Styling
                            let statusBadgeClass = "bg-green-50 text-green-700 border-green-200";
                            let StatusIcon = CheckCircle2;
                            if (applicationStatus === 'Shortlisted') {
                                statusBadgeClass = "bg-green-100 text-green-800 border-green-300";
                                StatusIcon = Award;
                            } else if (applicationStatus === 'Rejected') {
                                statusBadgeClass = "bg-red-100 text-red-800 border-red-300";
                                StatusIcon = XCircle;
                            } else if (applicationStatus === 'Pending') {
                                statusBadgeClass = "bg-amber-50 text-amber-700 border-amber-200";
                                StatusIcon = Clock;
                            }

                            return (
                                <div key={job._id} className={`bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border flex flex-col group overflow-hidden ${applied && applicationStatus === 'Shortlisted' ? 'border-green-200' : 'border-slate-100'}`}>
                                    <div className={`h-2 w-full transition-opacity ${!activeStudent || (isEligible && !applied) ? 'bg-gradient-to-r from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-100' : applied && applicationStatus === 'Shortlisted' ? 'bg-green-400 opacity-100' : applied && applicationStatus === 'Rejected' ? 'bg-red-400 opacity-100' : applied && applicationStatus === 'Pending' ? 'bg-amber-400 opacity-100' : 'bg-slate-200 opacity-100'}`}></div>
                                    <div className="p-6 flex-grow">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                                <Building className="h-6 w-6 text-slate-700" />
                                            </div>

                                            {/* Dynamic Status Badges */}
                                            {applied && (
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${statusBadgeClass}`}>
                                                    <StatusIcon className="h-3.5 w-3.5" />
                                                    {applicationStatus}
                                                </span>
                                            )}

                                            {/* Ineligible Logic */}
                                            {activeStudent && !isEligible && !applied && (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-slate-500 border border-slate-200">
                                                    <AlertCircle className="h-3.5 w-3.5" />
                                                    Ineligible
                                                </span>
                                            )}
                                        </div>

                                        <h3 className={`text-xl font-bold mb-1 transition-colors ${!activeStudent || isEligible ? 'text-slate-900 group-hover:text-blue-600' : 'text-slate-500'}`}>{job.jobRole}</h3>
                                        <p className="text-slate-600 font-medium mb-5">{job.companyName}</p>

                                        <div className="space-y-3 mb-6">
                                            <div className="flex items-center text-slate-600">
                                                <DollarSign className="h-4.5 w-4.5 text-slate-400 mr-2" />
                                                <span className="text-sm font-medium">{typeof job.salaryLPA === 'number' ? job.salaryLPA.toFixed(2) : job.salaryLPA} LPA</span>
                                            </div>
                                            <div className={`flex items-center ${activeStudent && !isEligible ? 'text-red-500 font-semibold' : 'text-slate-600'}`}>
                                                <Award className={`h-4.5 w-4.5 mr-2 ${activeStudent && !isEligible ? 'text-red-400' : 'text-slate-400'}`} />
                                                <span className="text-sm font-medium">Min CGPA: {typeof job.minCgpa === 'number' ? job.minCgpa.toFixed(2) : job.minCgpa}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-6 pt-0 mt-auto">
                                        {!activeStudent ? (
                                            <button
                                                onClick={() => alert("Please securely connect your USN first.")}
                                                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 cursor-pointer"
                                            >
                                                Connect Session to Apply
                                            </button>
                                        ) : applied ? (
                                            <button
                                                disabled
                                                className={`w-full py-2.5 px-4 rounded-xl text-sm font-bold transition-all duration-200 shadow-sm border cursor-not-allowed ${applicationStatus === 'Shortlisted' ? 'bg-green-50 text-green-600 border-green-200' :
                                                    applicationStatus === 'Rejected' ? 'bg-red-50 text-red-500 border-red-200' :
                                                        'bg-amber-50 text-amber-600 border-amber-200'
                                                    }`}
                                            >
                                                Status: {applicationStatus}
                                            </button>
                                        ) : !isEligible ? (
                                            <button
                                                disabled
                                                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                                            >
                                                Ineligible: {ineligibilityReason}
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => handleApply(job._id)}
                                                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/25 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer"
                                            >
                                                Apply Now
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default JobBoard;
