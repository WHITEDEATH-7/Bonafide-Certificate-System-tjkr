import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';
import toast from 'react-hot-toast';
import axios from '../utils/axios';

const AuditLogs = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const response = await axios.get('/admin/logs');
                if (response.data.success) {
                    setRequests(response.data.requests);
                }
            } catch (error) {
                toast.error('Failed to load system logs');
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    // Generate chronological audit log events from requests
    const generateEvents = () => {
        let events = [];

        requests.forEach(req => {
            const student = req.studentId || {};
            const studentName = student.name || 'Unknown Student';
            const enrollmentId = student.enrollmentId || 'N/A';
            const dept = student.department || 'N/A';

            // Event 1: Submission (always exists)
            events.push({
                id: `${req._id}-submit`,
                timestamp: new Date(req.appliedAt || req.createdAt),
                type: 'SUBMISSION',
                icon: 'edit_document',
                iconBg: 'bg-blue-50 text-blue-600 border border-blue-100',
                message: `Student ${studentName} (${enrollmentId}) submitted a new bonafide certificate request for Semester ${req.semester}.`,
                details: `Purpose: "${req.reason}"`,
                enrollmentId,
                name: studentName,
                department: dept
            });

            // Event 2: HOD Recommendation (exists if status is PENDING_REGISTRAR or APPROVED, or REJECTED with hodRemarks)
            const hasHodActivity = req.status === 'PENDING_REGISTRAR' || req.status === 'APPROVED' || (req.status === 'REJECTED' && req.hodRemarks);
            if (hasHodActivity) {
                const isRecommendation = req.status === 'PENDING_REGISTRAR' || req.status === 'APPROVED';
                events.push({
                    id: `${req._id}-hod`,
                    timestamp: new Date(req.createdAt), // Approximate HOD action time
                    type: isRecommendation ? 'HOD_RECOMMENDATION' : 'HOD_REJECTION',
                    icon: isRecommendation ? 'recommend' : 'cancel',
                    iconBg: isRecommendation ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-red-50 text-red-600 border border-red-100',
                    message: isRecommendation 
                        ? `HOD recommended the certificate request of Student ${studentName} (${enrollmentId}) to the Registrar.`
                        : `HOD rejected the certificate request of Student ${studentName} (${enrollmentId}).`,
                    details: `HOD Remarks: "${req.hodRemarks || 'None'}"`,
                    enrollmentId,
                    name: studentName,
                    department: dept
                });
            }

            // Event 3: Registrar Final Approval (exists if status is APPROVED)
            if (req.status === 'APPROVED') {
                events.push({
                    id: `${req._id}-registrar-approve`,
                    timestamp: new Date(req.updatedAt),
                    type: 'REGISTRAR_APPROVAL',
                    icon: 'verified',
                    iconBg: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
                    message: `Registrar granted final approval for Student ${studentName} (${enrollmentId})'s certificate.`,
                    details: `Verification ID: ${req.verificationId || 'N/A'} • Remarks: "${req.registrarRemarks || 'Approved'}"`,
                    enrollmentId,
                    name: studentName,
                    department: dept
                });
            }

            // Event 4: Registrar Rejection (exists if status is REJECTED and registrarRemarks is present)
            if (req.status === 'REJECTED' && req.registrarRemarks) {
                events.push({
                    id: `${req._id}-registrar-reject`,
                    timestamp: new Date(req.updatedAt),
                    type: 'REGISTRAR_REJECTION',
                    icon: 'block',
                    iconBg: 'bg-red-50 text-red-600 border border-red-100',
                    message: `Registrar rejected the certificate request of Student ${studentName} (${enrollmentId}).`,
                    details: `Registrar Remarks: "${req.registrarRemarks}"`,
                    enrollmentId,
                    name: studentName,
                    department: dept
                });
            }
        });

        // Sort events chronologically (newest first)
        return events.sort((a, b) => b.timestamp - a.timestamp);
    };

    const allEvents = generateEvents();

    // Filter events by search query
    const filteredEvents = allEvents.filter(e => 
        e.enrollmentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <DashboardLayout>
            <Header title="System Audit Logs" subtitle={user?.role === 'hod' ? `Track chronological actions and approvals for the ${user.department}` : 'Track all database requests and administrative approvals chronologically'} />
            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-50">
                <div className="max-w-5xl mx-auto space-y-6">
                    {/* Search Bar */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                        <div className="relative">
                            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                placeholder="Search logs by student name, enrollment ID, or action type..."
                            />
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 space-y-3">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                                <p className="text-sm text-gray-400">Compiling activity logs...</p>
                            </div>
                        ) : filteredEvents.length === 0 ? (
                            <div className="text-center py-20 px-6">
                                <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Icon name="receipt_long" size={32} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-700">No Activity Logs</h3>
                                <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
                                    No logs found matching your search.
                                </p>
                            </div>
                        ) : (
                            <div className="relative border-l-2 border-gray-100 pl-6 space-y-8 ml-4">
                                {filteredEvents.map(e => (
                                    <div key={e.id} className="relative animate-fade-in">
                                        {/* Timeline Bullet Icon */}
                                        <span className={`absolute -left-[37px] top-0.5 w-7.5 h-7.5 rounded-full flex items-center justify-center ${e.iconBg}`}>
                                            <Icon name={e.icon} size={16} />
                                        </span>

                                        {/* Event Content */}
                                        <div className="space-y-1">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                                <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider">{e.type}</span>
                                                <span className="text-xs text-gray-400">
                                                    {e.timestamp.toLocaleString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        second: '2-digit'
                                                    })}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-700 leading-relaxed font-semibold">{e.message}</p>
                                            {e.details && (
                                                <div className="text-xs bg-gray-50 text-gray-500 rounded-lg p-2.5 mt-1 border border-gray-100 w-fit max-w-lg font-mono">
                                                    {e.details}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AuditLogs;
