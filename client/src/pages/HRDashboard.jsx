import React, { useState, useEffect } from 'react';
import { Users, Trash2, Search, ArrowLeft, Briefcase, Building, DollarSign, Award, Eye, X, FileText, LogOut, Download, Activity, CheckCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const HRDashboard = () => {
    const [students, setStudents] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [stats, setStats] = useState({ totalStudents: 0, activeJobs: 0, totalApplications: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterBranch, setFilterBranch] = useState('All');

    // Job form state
    const [jobData, setJobData] = useState({ companyName: '', jobRole: '', salaryLPA: '', minCgpa: '' });
    const [jobStatus, setJobStatus] = useState({ type: '', message: '' });
    const [postingJob, setPostingJob] = useState(false);

    // Applicants Modal state
    const [showModal, setShowModal] = useState(false);
    const [activeJob, setActiveJob] = useState(null);
    const [applicants, setApplicants] = useState([]);
    const [loadingApplicants, setLoadingApplicants] = useState(false);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [studentsRes, jobsRes, statsRes] = await Promise.all([
                fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/students'),
                fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/jobs'),
                fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/stats')
            ]);
            if (!studentsRes.ok || !jobsRes.ok || !statsRes.ok) throw new Error('Failed to fetch data from API');

            const studentsData = await studentsRes.json();
            const jobsData = await jobsRes.json();
            const statsData = await statsRes.json();

            setStudents(studentsData);
            setJobs(jobsData);
            setStats(statsData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteStudent = async (id) => {
        if (!window.confirm("Are you sure you want to delete this student record?")) return;
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/students/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setStudents(students.filter(student => student._id !== id));
                setStats(prev => ({ ...prev, totalStudents: Math.max(0, prev.totalStudents - 1) }));
            } else {
                alert('Failed to delete student');
            }
        } catch (error) {
            alert('Error deleting student');
        }
    };

    const handleJobChange = (e) => setJobData({ ...jobData, [e.target.name]: e.target.value });

    const handleJobSubmit = async (e) => {
        e.preventDefault();
        setPostingJob(true);
        setJobStatus({ type: '', message: '' });

        try {
            const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/jobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...jobData, salaryLPA: Number(jobData.salaryLPA), minCgpa: Number(jobData.minCgpa) })
            });
            const data = await res.json();
            if (res.ok) {
                setJobStatus({ type: 'success', message: 'Job posted successfully!' });
                setJobs([data.job, ...jobs]);
                setStats(prev => ({ ...prev, activeJobs: prev.activeJobs + 1 }));
                setJobData({ companyName: '', jobRole: '', salaryLPA: '', minCgpa: '' });
                setTimeout(() => setJobStatus({ type: '', message: '' }), 3000);
            } else {
                setJobStatus({ type: 'error', message: data.error || 'Failed to post job' });
            }
        } catch (error) {
            setJobStatus({ type: 'error', message: 'Network error posting job' });
        }
        setPostingJob(false);
    };

    const handleViewApplicants = async (job) => {
        setActiveJob(job);
        setShowModal(true);
        setLoadingApplicants(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/jobs/${job._id}/applicants`);
            const data = await res.json();
            setApplicants(data);
        } catch (err) {
            console.error(err);
        }
        setLoadingApplicants(false);
    };

    const handleUpdateStatus = async (applicationId, newStatus) => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/applications/${applicationId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                setApplicants(applicants.map(app => app.applicationId === applicationId ? { ...app, status: newStatus } : app));
            } else {
                alert("Failed to update applicant status");
            }
        } catch (err) {
            alert("Network error updating standard application status");
        }
    };

    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem('isHR');
        navigate('/');
    };

    const handleDownloadSelection = () => {
        const eligible = students.filter(s => typeof s.cgpa === 'number' && s.cgpa >= 7.5);
        if(eligible.length === 0) return alert('No students meet the 7.5 CGPA cutoff');
        const headers = "Name,USN,Branch,CGPA\n";
        const rows = eligible.map(s => `${s.name},${s.usn},${s.branch},${s.cgpa}`).join("\n");
        const blob = new Blob([headers + rows], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Selection_List.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const filteredStudents = filterBranch === 'All' ? students : students.filter(s => s.branch === filterBranch);
    const uniqueBranches = ['All', ...new Set(students.map(s => s.branch).filter(Boolean))];

    const getBranchColorClass = (branch) => {
        if (!branch) return "bg-slate-50 text-slate-700 border-slate-200";
        const b = branch.toLowerCase();
        if (b.includes('cse')) return "bg-blue-50 text-blue-700 border-blue-200";
        if (b.includes('aiml')) return "bg-purple-50 text-purple-700 border-purple-200";
        if (b.includes('ise')) return "bg-green-50 text-green-700 border-green-200";
        if (b.includes('ece')) return "bg-orange-50 text-orange-700 border-orange-200";
        if (b.includes('mech')) return "bg-red-50 text-red-700 border-red-200";
        if (b.includes('civil')) return "bg-amber-50 text-amber-700 border-amber-200";
        if (b.includes('electrical')) return "bg-yellow-50 text-yellow-700 border-yellow-200";
        if (b.includes('chemical')) return "bg-teal-50 text-teal-700 border-teal-200";
        return "bg-slate-50 text-slate-700 border-slate-200";
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans p-4 md:p-8 text-slate-800 transition-colors">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Link to="/" className="text-slate-500 hover:text-blue-600 transition-colors">
                                <ArrowLeft className="h-6 w-6" />
                            </Link>
                            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">HR Dashboard</h1>
                        </div>
                        <p className="text-slate-500 mb-5">Manage student registrations, post jobs, and track applicants explicitly.</p>
                        
                        <div className="flex flex-wrap items-center gap-3">
                            <button onClick={handleLogout} className="inline-flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-100 transition-all border border-red-200 shadow-sm cursor-pointer">
                                <LogOut className="h-4 w-4" /> Logout
                            </button>
                            <button onClick={handleDownloadSelection} className="inline-flex items-center gap-2 bg-white text-slate-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-all border border-slate-200 shadow-sm cursor-pointer">
                                <Download className="h-4 w-4" /> Download Selection List
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
                        <div className="h-2.5 w-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                        <span className="text-sm font-medium text-slate-700">System Online</span>
                    </div>
                </div>

                {/* Premium Analytics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-all group">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Jobs</p>
                            <div className="bg-indigo-50 p-2 rounded-lg border border-indigo-100 group-hover:bg-indigo-100 transition-colors"><Briefcase className="h-5 w-5 text-indigo-600" /></div>
                        </div>
                        <p className="text-4xl font-extrabold text-slate-900">{loading ? '...' : stats.activeJobs}</p>
                    </div>
                    
                    <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-all group">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Students</p>
                            <div className="bg-blue-50 p-2 rounded-lg border border-blue-100 group-hover:bg-blue-100 transition-colors"><Users className="h-5 w-5 text-blue-600" /></div>
                        </div>
                        <p className="text-4xl font-extrabold text-slate-900">{loading ? '...' : stats.totalStudents}</p>
                    </div>
                    
                    <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-all group">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Applications</p>
                            <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-100 group-hover:bg-emerald-100 transition-colors"><FileText className="h-5 w-5 text-emerald-600" /></div>
                        </div>
                        <p className="text-4xl font-extrabold text-slate-900">{loading ? '...' : stats.totalApplications}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
                    {/* Left Column: Post a Job */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-8">
                            <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                                <Briefcase className="h-5 w-5 text-indigo-600" />
                                <h2 className="text-lg font-semibold text-slate-900">Post a Job</h2>
                            </div>
                            <div className="p-6">
                                <form className="space-y-4" onSubmit={handleJobSubmit}>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Company Name</label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Building className="h-4 w-4 text-slate-400" /></div>
                                            <input name="companyName" type="text" required value={jobData.companyName} onChange={handleJobChange}
                                                className="pl-10 block w-full border-slate-300 rounded-xl py-2 bg-white text-slate-900 placeholder-slate-400 focus:ring-blue-500 focus:border-blue-500 sm:text-sm border transition-colors" placeholder="Tech Corp" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Job Role</label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Briefcase className="h-4 w-4 text-slate-400" /></div>
                                            <input name="jobRole" type="text" required value={jobData.jobRole} onChange={handleJobChange}
                                                className="pl-10 block w-full border-slate-300 rounded-xl py-2 bg-white text-slate-900 placeholder-slate-400 focus:ring-blue-500 focus:border-blue-500 sm:text-sm border transition-colors" placeholder="Software Engineer" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Salary (LPA)</label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><DollarSign className="h-4 w-4 text-slate-400" /></div>
                                            <input name="salaryLPA" type="number" step="0.1" min="0" required value={jobData.salaryLPA} onChange={handleJobChange}
                                                className="pl-10 block w-full border-slate-300 rounded-xl py-2 bg-white text-slate-900 placeholder-slate-400 focus:ring-blue-500 focus:border-blue-500 sm:text-sm border transition-colors" placeholder="12.5" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Minimum CGPA</label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Award className="h-4 w-4 text-slate-400" /></div>
                                            <input name="minCgpa" type="number" step="0.01" min="0" max="10" required value={jobData.minCgpa} onChange={handleJobChange}
                                                className="pl-10 block w-full border-slate-300 rounded-xl py-2 bg-white text-slate-900 placeholder-slate-400 focus:ring-blue-500 focus:border-blue-500 sm:text-sm border transition-colors" placeholder="7.5" />
                                        </div>
                                    </div>
                                    {jobStatus.message && (
                                        <div className={`p-3 rounded-lg text-sm font-medium border ${jobStatus.type === 'error' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-600 border-green-200'}`}>{jobStatus.message}</div>
                                    )}
                                    <button type="submit" disabled={postingJob}
                                        className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-sm cursor-pointer">
                                        {postingJob ? 'Posting...' : 'Post Job'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Middle Column: Student Directory */}
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col">
                            <div className="p-4 sm:p-6 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-50 gap-4">
                                <h2 className="text-lg font-semibold text-slate-900">Student Directory</h2>
                                <select 
                                    value={filterBranch} 
                                    onChange={(e) => setFilterBranch(e.target.value)} 
                                    className="border border-slate-300 rounded-lg text-sm px-3 py-1.5 bg-white text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    {uniqueBranches.map(b => (
                                        <option key={b} value={b}>{b}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[460px]">
                                <table className="min-w-full divide-y divide-slate-200">
                                    <thead className="bg-slate-50 sticky top-0">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Candidate Name</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">USN</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Branch</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">CGPA</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {loading ? (
                                            <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
                                        ) : filteredStudents.map((student) => (
                                            <tr key={student._id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-slate-900">{student.name}</div></td>
                                                <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-mono text-slate-500">{student.usn}</div></td>
                                                <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getBranchColorClass(student.branch)}`}>{student.branch}</span></td>
                                                <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-semibold text-slate-700">{typeof student.cgpa === 'number' ? student.cgpa.toFixed(2) : student.cgpa}</div></td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <button onClick={() => handleDeleteStudent(student._id)} className="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg cursor-pointer transition-colors border border-red-100"><Trash2 className="h-4 w-4" /></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredStudents.length === 0 && !loading && (
                                            <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No students found for this branch.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>


                </div>

                {/* Bottom Section: Active Jobs */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
                    <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                        <h2 className="text-lg font-semibold text-slate-900">Company Job Postings</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Company</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Salary</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Min CGPA</th>
                                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Tracking</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {jobs.map((job) => (
                                    <tr key={job._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-5 whitespace-nowrap"><div className="text-sm font-bold text-indigo-600">{job.jobRole}</div></td>
                                        <td className="px-6 py-5 whitespace-nowrap"><div className="text-sm font-medium text-slate-900">{job.companyName}</div></td>
                                        <td className="px-6 py-5 whitespace-nowrap"><div className="text-sm text-slate-600">{typeof job.salaryLPA === 'number' ? job.salaryLPA.toFixed(2) : job.salaryLPA} LPA</div></td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-amber-50 text-amber-700 border border-amber-200">{typeof job.minCgpa === 'number' ? job.minCgpa.toFixed(2) : job.minCgpa}</span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-right">
                                            <button onClick={() => handleViewApplicants(job)} className="inline-flex items-center px-4 py-2 border border-slate-200 text-xs font-semibold rounded-lg shadow-sm text-slate-700 bg-white hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer">
                                                <Eye className="h-4 w-4 mr-2 text-slate-500" /> Applicants
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {jobs.length === 0 && !loading && (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No jobs posted yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Overlay */}
            {showModal && activeJob && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
                        <div className="fixed inset-0 transition-opacity bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                        <div className="relative inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-3xl shadow-xl sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full border border-slate-200">
                            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">Applicants for {activeJob.jobRole}</h3>
                                    <p className="text-sm text-slate-500">{activeJob.companyName}</p>
                                </div>
                                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="p-6 max-h-[60vh] overflow-y-auto">
                                {loadingApplicants ? (
                                    <p className="text-center text-slate-500 py-4">Loading applicants...</p>
                                ) : applicants.length === 0 ? (
                                    <p className="text-center text-slate-500 py-8 bg-slate-50 rounded-xl border border-slate-200 border-dashed">No students have applied for this position yet.</p>
                                ) : (
                                    <ul className="space-y-4">
                                        {applicants.map((student, idx) => student && (
                                            <li key={idx} className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center bg-white hover:bg-slate-50 rounded-xl transition-colors border border-slate-200 shadow-sm">
                                                <div className="flex items-center mb-4 sm:mb-0">
                                                    <div className="bg-indigo-100 text-indigo-700 font-bold h-12 w-12 rounded-full flex items-center justify-center mr-4">
                                                        {student.name ? student.name.charAt(0).toUpperCase() : '?'}
                                                    </div>
                                                    <div>
                                                        <p className="text-base font-semibold text-slate-900">{student.name}</p>
                                                        <p className="text-xs text-slate-500 font-mono mb-1.5">{student.usn}</p>
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className={`px-2 py-0.5 text-[10px] font-medium border rounded ${getBranchColorClass(student.branch)}`}>
                                                                {student.branch}
                                                            </span>
                                                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                                                CGPA: {typeof student.cgpa === 'number' ? student.cgpa.toFixed(2) : student.cgpa}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Status Output & Action Buttons */}
                                                <div className="text-right flex items-center gap-3">
                                                    {student.status === 'Pending' ? (
                                                        <div className="flex gap-2">
                                                            <button onClick={() => handleUpdateStatus(student.applicationId, 'Shortlisted')} className="px-3 py-1.5 text-xs font-semibold bg-green-50 text-green-700 hover:bg-green-100 hover:shadow-sm rounded-lg transition-all border border-green-200 cursor-pointer">
                                                                Shortlist
                                                            </button>
                                                            <button onClick={() => handleUpdateStatus(student.applicationId, 'Rejected')} className="px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 hover:shadow-sm rounded-lg transition-all border border-red-200 cursor-pointer">
                                                                Reject
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className={`px-3 py-1.5 text-xs font-bold rounded-lg border shadow-sm ${student.status === 'Shortlisted' ? 'bg-green-100 text-green-800 border-green-300' : 'bg-red-100 text-red-800 border-red-300'}`}>
                                                            {student.status === 'Shortlisted' ? <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3"/> Shortlisted</span> : student.status}
                                                        </span>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-right">
                                <button onClick={() => setShowModal(false)} className="px-5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-sm transition-colors cursor-pointer">
                                    Close Window
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HRDashboard;
