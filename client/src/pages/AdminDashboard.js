import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import axios from '../utils/axios';
import toast from 'react-hot-toast';
import { generateCertificatePDF } from '../utils/pdfGenerator';

const AdminDashboard = () => {
    const { user, isHOD, isRegistrar } = useAuth();
    const [requests, setRequests] = useState([]);
    const [approvedRequests, setApprovedRequests] = useState([]);
    const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('pending');
    const [searchQuery, setSearchQuery] = useState('');
    const [deptFilter, setDeptFilter] = useState('');
    const [pendingPage, setPendingPage] = useState(1);
    const [pendingTotalPages, setPendingTotalPages] = useState(1);
    const [approvedPage, setApprovedPage] = useState(1);
    const [approvedTotalPages, setApprovedTotalPages] = useState(1);

    useEffect(() => {
        fetchData();
    }, [pendingPage, approvedPage]);

    // Filter pending requests
    const filteredRequests = requests.filter(req => {
        const student = req.studentId || {};
        const term = searchQuery.toLowerCase();
        const matchesSearch = 
            (student.name || '').toLowerCase().includes(term) ||
            (student.enrollmentId || '').toLowerCase().includes(term) ||
            (student.department || '').toLowerCase().includes(term) ||
            (req.reason || '').toLowerCase().includes(term);
            
        const matchesDept = !isRegistrar || deptFilter === '' || student.department === deptFilter;
        
        return matchesSearch && matchesDept;
    });

    // Filter approved requests
    const filteredApprovedRequests = approvedRequests.filter(req => {
        const student = req.studentId || {};
        const term = searchQuery.toLowerCase();
        const matchesSearch = 
            (student.name || '').toLowerCase().includes(term) ||
            (student.enrollmentId || '').toLowerCase().includes(term) ||
            (student.department || '').toLowerCase().includes(term) ||
            (req.reason || '').toLowerCase().includes(term) ||
            (req.verificationId || '').toLowerCase().includes(term);
            
        const matchesDept = !isRegistrar || deptFilter === '' || student.department === deptFilter;
        
        return matchesSearch && matchesDept;
    });

    // Unique list of departments for Registrar filtering
    const departmentsList = Array.from(
        new Set([
            ...requests.map(r => r.studentId?.department),
            ...approvedRequests.map(r => r.studentId?.department)
        ].filter(Boolean))
    );

    const fetchData = async () => {
        try {
            const endpoint = isHOD ? '/admin/hod/pending' : '/admin/reg/pending';
            const [requestsRes, statsRes, approvedRes] = await Promise.all([
                axios.get(`${endpoint}?page=${pendingPage}&limit=20`),
                axios.get('/admin/stats'),
                axios.get(`/admin/approved?page=${approvedPage}&limit=20`)
            ]);
            setRequests(requestsRes.data.requests || []);
            setPendingTotalPages(requestsRes.data.pages || 1);
            setStats(statsRes.data.stats);
            setApprovedRequests(approvedRes.data.requests || []);
            setApprovedTotalPages(approvedRes.data.pages || 1);
        } catch (error) {
            toast.error('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (requestId) => {
        setActionLoading(true);
        try {
            const endpoint = isHOD
                ? `/admin/hod/approve/${requestId}`
                : `/admin/reg/approve/${requestId}`;
            await axios.patch(endpoint, {
                remarks: isHOD ? 'Recommended by HOD' : 'Approved by Registrar'
            });
            toast.success(isHOD ? 'Recommended to Registrar' : 'Certificate Approved!');

            setShowDetails(false);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Action failed');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDownloadPDF = async (request) => {
        try {
            await generateCertificatePDF(request, request.studentId);
            toast.success('Certificate PDF downloaded!');
        } catch (error) {
            console.error('PDF download error:', error);
            toast.error('Failed to generate PDF');
        }
    };

    const handleReject = async (requestId) => {
        setActionLoading(true);
        try {
            const endpoint = isHOD
                ? `/admin/hod/reject/${requestId}`
                : `/admin/reg/reject/${requestId}`;
            await axios.patch(endpoint, {
                remarks: 'Rejected - Please contact office for details'
            });
            toast.success('Request rejected');
            setShowDetails(false);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Action failed');
        } finally {
            setActionLoading(false);
        }
    };

    const openDetails = (request) => {
        setSelectedRequest(request);
        setShowDetails(true);
    };

    // Theme classes
    const isDark = isRegistrar;
    const cardBg = isDark ? 'bg-registrar-card border-registrar-border' : 'bg-white border-gray-100';
    const contentBg = isDark ? 'bg-registrar-bg' : 'bg-gray-50';
    const textPrimary = isDark ? 'text-white' : 'text-gray-800';
    const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';
    const textMuted = isDark ? 'text-gray-500' : 'text-gray-400';
    const tableBg = isDark ? 'bg-registrar-bg' : 'bg-gray-50';
    const rowHover = isDark ? 'hover:bg-registrar-surface' : 'hover:bg-gray-50';
    const dividerColor = isDark ? 'divide-registrar-border' : 'divide-gray-100';
    const borderColor = isDark ? 'border-registrar-border' : 'border-gray-100';
    const actionBtnBg = isDark
        ? 'bg-gold text-registrar-bg hover:bg-gold-500 font-semibold'
        : 'bg-primary text-white hover:bg-primary-700 font-semibold';

    const statCards = [
        {
            label: 'Pending Approval',
            value: stats.pending,
            icon: 'pending_actions',
            iconBg: isDark ? 'bg-yellow-500/10' : 'bg-amber-50',
            iconColor: isDark ? 'text-yellow-500' : 'text-amber-500',
            trend: '+5%',
            trendUp: true,
        },
        {
            label: isDark ? 'Issued Today' : 'Approved',
            value: stats.approved,
            icon: 'verified',
            iconBg: isDark ? 'bg-emerald-500/10' : 'bg-emerald-50',
            iconColor: isDark ? 'text-emerald-500' : 'text-emerald-500',
            trend: '-2%',
            trendUp: false,
        },
        {
            label: 'Total Processed',
            value: stats.total,
            icon: 'query_stats',
            iconBg: isDark ? 'bg-blue-500/10' : 'bg-blue-50',
            iconColor: isDark ? 'text-blue-400' : 'text-primary',
            trend: '+12%',
            trendUp: true,
        },
    ];

    return (
        <DashboardLayout>
            <Header
                title={isHOD ? "Bonafide Portal" : "Registrar Final Approval Panel"}
                subtitle={isHOD ? "Review and recommend student applications to the registrar." : "Review student requests cleared by departmental heads"}
                showSearch={true}
                searchVal={searchQuery}
                onSearchChange={setSearchQuery}
            />

            <div className={`flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 ${contentBg} ${isDark ? 'dark-scroll' : ''}`}>
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                    {statCards.map((card) => (
                        <div key={card.label} className={`rounded-2xl border p-6 ${cardBg} animate-fade-in`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className={`text-xs font-medium ${textMuted} uppercase tracking-wider`}>{card.label}</p>
                                    <h3 className={`text-3xl font-bold ${textPrimary} mt-1`}>{card.value}</h3>
                                </div>
                                <div className={`w-12 h-12 ${card.iconBg} rounded-xl flex items-center justify-center`}>
                                    <Icon name={card.icon} className={card.iconColor} size={24} />
                                </div>
                            </div>
                            <div className="mt-3 flex items-center text-xs">
                                <Icon name={card.trendUp ? 'trending_up' : 'trending_down'} className={card.trendUp ? 'text-emerald-500 mr-1' : 'text-red-400 mr-1'} size={14} />
                                <span className={card.trendUp ? 'text-emerald-500' : 'text-red-400'}>{card.trend}</span>
                                <span className={`ml-1 ${textMuted}`}>from yesterday</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Tab Switcher */}
                <div className={`flex space-x-1 mb-6 p-1 rounded-xl w-fit ${isDark ? 'bg-registrar-surface' : 'bg-gray-100'}`}>
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`px-5 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'pending'
                                ? isDark ? 'bg-gold text-registrar-bg shadow' : 'bg-white text-gray-800 shadow'
                                : isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Icon name="pending_actions" className="align-middle mr-1" size={14} />
                        Pending ({requests.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('approved')}
                        className={`px-5 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'approved'
                                ? isDark ? 'bg-gold text-registrar-bg shadow' : 'bg-white text-gray-800 shadow'
                                : isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Icon name="verified" className="align-middle mr-1" size={14} />
                        {isHOD ? 'Forwarded to Registrar' : 'Approved'} ({approvedRequests.length})
                    </button>
                </div>

                {/* Applications Table */}
                {activeTab === 'pending' && (
                    <div className={`rounded-2xl border ${cardBg}`}>
                        <div className={`p-6 border-b ${borderColor}`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className={`text-base font-bold ${textPrimary}`}>Applications Awaiting Approval</h3>
                                    <p className={`text-xs mt-0.5 ${textMuted}`}>
                                        {filteredRequests.length} {filteredRequests.length === 1 ? 'request' : 'requests'} pending review
                                    </p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {isRegistrar && (
                                        <select
                                            value={deptFilter}
                                            onChange={(e) => setDeptFilter(e.target.value)}
                                            className={`px-3 py-2 border rounded-xl text-xs font-semibold bg-transparent transition-all duration-200 cursor-pointer ${
                                                isDark 
                                                    ? 'border-registrar-border text-gray-300 focus:border-gold focus:ring-1 focus:ring-gold/30' 
                                                    : 'border-gray-200 text-gray-600 focus:ring-2 focus:ring-primary/20 focus:border-primary'
                                            }`}
                                        >
                                            <option value="" className={isDark ? 'bg-registrar-card text-gray-300' : 'bg-white text-gray-600'}>All Departments</option>
                                            {departmentsList.map(dept => (
                                                <option key={dept} value={dept} className={isDark ? 'bg-registrar-card text-gray-300' : 'bg-white text-gray-600'}>{dept}</option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className={tableBg}>
                                    <tr>
                                        {['Student Info', 'Roll Number', 'Department', 'Purpose', isHOD ? 'Submission Date' : 'HOD Validation', 'Actions'].map(header => (
                                            <th key={header} className={`px-6 py-3 text-left text-[10px] font-semibold ${textMuted} uppercase tracking-wider`}>
                                                {header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className={dividerColor + ' divide-y'}>
                                    {filteredRequests.map((request) => (
                                        <tr key={request._id} className={`${rowHover} transition-colors`}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white ${isDark ? 'bg-gradient-to-br from-gold to-gold-600' : 'bg-gradient-to-br from-primary to-blue-600'
                                                        }`}>
                                                        {request.studentId?.name?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className={`text-sm font-medium ${textPrimary}`}>{request.studentId?.name}</p>
                                                        <p className={`text-xs ${textMuted}`}>
                                                            {request.semester} Semester
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm font-mono ${textSecondary}`}>{request.studentId?.enrollmentId}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm ${textSecondary}`}>{request.studentId?.department}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm ${textSecondary} italic`}>"{request.reason?.substring(0, 30)}..."</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {isHOD ? (
                                                    <span className={`text-sm ${textSecondary}`}>
                                                        {new Date(request.appliedAt).toLocaleDateString()}
                                                    </span>
                                                ) : (
                                                    <div className="flex items-center space-x-2">
                                                        <Icon name="verified" className="text-emerald-500" size={16} />
                                                        <div>
                                                            <p className="text-[10px] text-emerald-500 font-semibold uppercase tracking-wider">Verified by HOD</p>
                                                            <p className={`text-[10px] ${textMuted}`}>
                                                                {new Date(request.updatedAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => openDetails(request)}
                                                    className={`px-4 py-2 rounded-xl text-xs ${actionBtnBg} transition-all active:scale-95 flex items-center space-x-1.5`}
                                                >
                                                    <Icon name={isHOD ? 'recommend' : 'verified'} size={14} />
                                                    <span>{isHOD ? 'Review' : 'Final Approval'}</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}                                    {filteredRequests.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-16 text-center">
                                                <Icon name="inbox" className="text-gray-400 mx-auto mb-3 block" size={48} />
                                                <p className={textMuted}>No pending requests found</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
 
                        {filteredRequests.length > 0 && (
                            <div className={`p-4 border-t ${borderColor} flex items-center justify-between`}>
                                <p className={`text-xs ${textMuted}`}>
                                    Page {pendingPage} of {pendingTotalPages}
                                </p>
                                <div className="flex space-x-2">
                                    <button 
                                        type="button"
                                        disabled={pendingPage === 1}
                                        onClick={() => setPendingPage(prev => Math.max(prev - 1, 1))}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed ${
                                            isDark 
                                                ? 'bg-registrar-surface border border-registrar-border text-gray-300 hover:border-gold' 
                                                : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        ‹ Previous
                                    </button>
                                    <button 
                                        type="button"
                                        disabled={pendingPage === pendingTotalPages}
                                        onClick={() => setPendingPage(prev => Math.min(prev + 1, pendingTotalPages))}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed ${
                                            isDark 
                                                ? 'bg-registrar-surface border border-registrar-border text-gray-300 hover:border-gold' 
                                                : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        Next ›
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Approved Requests Table */}
                {activeTab === 'approved' && (
                    <div className={`rounded-2xl border ${cardBg}`}>
                        <div className={`p-6 border-b ${borderColor}`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className={`text-base font-bold ${textPrimary}`}>
                                        {isHOD ? 'Forwarded to Registrar' : 'Approved Certificates'}
                                    </h3>
                                    <p className={`text-xs mt-0.5 ${textMuted}`}>
                                        {filteredApprovedRequests.length} {filteredApprovedRequests.length === 1 ? 'certificate' : 'certificates'} issued
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className={tableBg}>
                                    <tr>
                                        {(isHOD 
                                            ? ['Student Info', 'Roll Number', 'Department', 'Approved On', 'Verification ID']
                                            : ['Student Info', 'Roll Number', 'Department', 'Approved On', 'Verification ID', 'Download']
                                        ).map(header => (
                                            <th key={header} className={`px-6 py-3 text-left text-[10px] font-semibold ${textMuted} uppercase tracking-wider`}>
                                                {header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className={dividerColor + ' divide-y'}>
                                    {filteredApprovedRequests.map((request) => (
                                        <tr key={request._id} className={`${rowHover} transition-colors`}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white bg-gradient-to-br from-emerald-500 to-emerald-600`}>
                                                        {request.studentId?.name?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className={`text-sm font-medium ${textPrimary}`}>{request.studentId?.name}</p>
                                                        <p className={`text-xs ${textMuted}`}>
                                                            {request.semester} Semester
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm font-mono ${textSecondary}`}>{request.studentId?.enrollmentId}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm ${textSecondary}`}>{request.studentId?.department}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm ${textSecondary}`}>
                                                    {new Date(request.updatedAt).toLocaleDateString()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {request.status === 'PENDING_REGISTRAR' ? (
                                                    <span className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-lg ${isDark ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                                                        Awaiting Registrar
                                                    </span>
                                                ) : (
                                                    <span className={`text-xs font-mono px-2 py-1 rounded-lg ${isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>
                                                        {request.verificationId || 'N/A'}
                                                    </span>
                                                )}
                                            </td>
                                            {isRegistrar && (
                                                <td className="px-6 py-4">
                                                    {request.status === 'PENDING_REGISTRAR' ? (
                                                        <button
                                                            disabled
                                                            className={`px-4 py-2 rounded-xl text-xs font-semibold opacity-50 cursor-not-allowed border flex items-center space-x-1.5 ${isDark ? 'border-registrar-border text-gray-500 bg-registrar-surface' : 'border-gray-200 bg-gray-50 text-gray-400'}`}
                                                        >
                                                            <Icon name="hourglass_empty" size={14} />
                                                            <span>Awaiting Signature</span>
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleDownloadPDF(request)}
                                                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all active:scale-95 flex items-center space-x-1.5 ${isDark
                                                                    ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
                                                                    : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200'
                                                                }`}
                                                        >
                                                            <Icon name="download" size={14} />
                                                            <span>Download PDF</span>
                                                        </button>
                                                    )}
                                                </td>
                                            )}
                                        </tr>
                                    ))}

                                    {filteredApprovedRequests.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-16 text-center">
                                                <Icon name="description" className="text-gray-400 mx-auto mb-3 block" size={48} />
                                                <p className={textMuted}>No approved certificates yet</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {filteredApprovedRequests.length > 0 && (
                            <div className={`p-4 border-t ${borderColor} flex items-center justify-between`}>
                                <p className={`text-xs ${textMuted}`}>
                                    Page {approvedPage} of {approvedTotalPages}
                                </p>
                                <div className="flex space-x-2">
                                    <button 
                                        type="button"
                                        disabled={approvedPage === 1}
                                        onClick={() => setApprovedPage(prev => Math.max(prev - 1, 1))}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed ${
                                            isDark 
                                                ? 'bg-registrar-surface border border-registrar-border text-gray-300 hover:border-gold' 
                                                : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        ‹ Previous
                                    </button>
                                    <button 
                                        type="button"
                                        disabled={approvedPage === approvedTotalPages}
                                        onClick={() => setApprovedPage(prev => Math.min(prev + 1, approvedTotalPages))}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed ${
                                            isDark 
                                                ? 'bg-registrar-surface border border-registrar-border text-gray-300 hover:border-gold' 
                                                : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        Next ›
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Footer */}
                {isDark && (
                    <div className="mt-8 text-center">
                        <p className="text-xs text-gray-600">
                            © 2024 University Bonafide Certificate System • Secure Registrar Portal v4.2.1
                        </p>
                    </div>
                )}
            </div>

            {/* Slide-out Detail Panel */}
            {showDetails && selectedRequest && (
                <>
                    {/* Backdrop */}
                    <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setShowDetails(false)}></div>

                    {/* Panel */}
                    <div className="fixed top-0 right-0 h-full w-full max-w-lg bg-white z-50 shadow-2xl flex flex-col animate-slide-in-right">
                        {/* Panel Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">Request Details</h3>
                                <p className="text-xs text-gray-400 font-mono">#{selectedRequest._id?.slice(-8).toUpperCase()}</p>
                            </div>
                            <button
                                onClick={() => setShowDetails(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all"
                            >
                                <Icon name="close" size={20} />
                            </button>
                        </div>

                        {/* Panel Body */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Student Info Card */}
                            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl">
                                <div className="w-14 h-14 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center">
                                    <span className="text-white font-bold text-lg">
                                        {selectedRequest.studentId?.name?.charAt(0)}
                                    </span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800">{selectedRequest.studentId?.name}</h4>
                                    <p className="text-sm text-gray-500">{selectedRequest.studentId?.department}</p>
                                    <p className="text-xs text-gray-400">
                                        Semester {selectedRequest.semester} • {selectedRequest.studentId?.enrollmentId}
                                    </p>
                                </div>
                            </div>

                            {/* Application Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Purpose</p>
                                    <p className="text-sm text-gray-700">{selectedRequest.reason}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Submitted</p>
                                    <p className="text-sm text-gray-700">
                                        {new Date(selectedRequest.appliedAt).toLocaleDateString()}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        {new Date(selectedRequest.appliedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>

                            {/* Receipt Preview */}
                            {selectedRequest.receiptUrl && (() => {
                                const url = selectedRequest.receiptUrl;
                                
                                const isPDF = url.toLowerCase().includes('.pdf') ||
                                              url.includes('/raw/upload/');

                                const googleViewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(url)}`;

                                return (
                                    <div className="mt-4 space-y-3">
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            Supporting Document
                                        </p>

                                        {isPDF ? (
                                            <div className="w-full rounded-xl border border-gray-200 
                                                            overflow-hidden bg-gray-100 flex flex-col 
                                                            items-center justify-center p-8 text-center">
                                                <Icon name="picture_as_pdf" className="text-gray-400 mb-3" size={48} />
                                                <p className="text-sm text-gray-600 mb-4">
                                                    PDF document attached
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => window.open(googleViewerUrl, '_blank', 'noopener,noreferrer')}
                                                    className="px-5 py-2.5 bg-primary text-white rounded-xl 
                                                               text-sm font-medium hover:bg-primary-700 
                                                               transition-all flex items-center space-x-2"
                                                >
                                                    <Icon name="open_in_new" size={18} />
                                                    <span>View PDF</span>
                                                </button>
                                            </div>
                                        ) : (
                                            <img
                                                src={url}
                                                alt="Receipt"
                                                className="w-full rounded-xl border border-gray-200 cursor-pointer"
                                                onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
                                            />
                                        )}
                                    </div>
                                );
                            })()}

                            {/* Timeline */}
                            <div>
                                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Request Timeline</p>
                                <div className="space-y-3">
                                    <div className="flex items-start space-x-3">
                                        <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <Icon name="check" className="text-emerald-600" size={14} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">Application Submitted</p>
                                            <p className="text-xs text-gray-400">{new Date(selectedRequest.appliedAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    {selectedRequest.status !== 'SUBMITTED' && (
                                        <div className="flex items-start space-x-3">
                                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <Icon name="hourglass_empty" className="text-primary" size={14} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-800">HOD Review</p>
                                                <p className="text-xs text-gray-400">Currently with {selectedRequest.studentId?.department}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Panel Footer - Actions */}
                        <div className="p-6 border-t border-gray-100 space-y-3">
                            {selectedRequest.status === 'APPROVED' ? (
                                isRegistrar ? (
                                    <button
                                        onClick={() => handleDownloadPDF(selectedRequest)}
                                        className="w-full bg-emerald-500 text-white py-3 rounded-xl font-semibold hover:bg-emerald-600 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
                                    >
                                        <Icon name="download" size={20} />
                                        <span>Download Certificate PDF</span>
                                    </button>
                                ) : (
                                    <div className="text-center py-2 text-emerald-600 font-semibold flex items-center justify-center space-x-1.5">
                                        <Icon name="check_circle" size={20} />
                                        <span>Certificate Approved & Issued</span>
                                    </div>
                                )
                            ) : selectedRequest.status === 'PENDING_REGISTRAR' && isHOD ? (
                                <button
                                    disabled
                                    className="w-full py-3 rounded-xl font-semibold border border-gray-200 bg-gray-50 text-gray-400 flex items-center justify-center space-x-2 cursor-not-allowed"
                                >
                                    <Icon name="hourglass_empty" size={20} />
                                    <span>Awaiting Registrar Signature</span>
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={() => handleApprove(selectedRequest._id)}
                                        disabled={actionLoading}
                                        className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary-700 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                                    >
                                        <Icon name="check_circle" size={20} />
                                        <span>{isHOD ? 'Recommend to Registrar' : 'Final Approval & Generate PDF'}</span>
                                    </button>
                                    <button
                                        onClick={() => handleReject(selectedRequest._id)}
                                        disabled={actionLoading}
                                        className="w-full border border-red-200 text-red-600 py-3 rounded-xl font-semibold hover:bg-red-50 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                                    >
                                        <Icon name="cancel" size={20} />
                                        <span>Reject Request</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </>
            )}
        </DashboardLayout>
    );
};

export default AdminDashboard;
