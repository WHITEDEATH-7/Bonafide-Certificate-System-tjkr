import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { generateCertificatePDF } from '../utils/pdfGenerator';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';
import toast from 'react-hot-toast';
import axios from '../utils/axios';

const RequestHistory = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await axios.get('/requests/my-requests');
                if (response.data.success) {
                    setRequests(response.data.requests);
                }
            } catch (error) {
                toast.error('Failed to load application history');
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const handleDownload = async (request) => {
        try {
            await generateCertificatePDF(request, user);
            toast.success('Certificate PDF downloaded!');
        } catch (error) {
            console.error('PDF generation error:', error);
            toast.error('Failed to generate PDF');
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'SUBMITTED':
                return (
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-600 border border-amber-100 flex items-center w-fit">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse"></span>
                        Pending HOD
                    </span>
                );
            case 'PENDING_REGISTRAR':
                return (
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-600 border border-blue-100 flex items-center w-fit">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5 animate-pulse"></span>
                        Pending Registrar
                    </span>
                );
            case 'APPROVED':
                return (
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center w-fit">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                        Approved
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-50 text-red-600 border border-red-100 flex items-center w-fit">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5"></span>
                        Rejected
                    </span>
                );
            default:
                return (
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-50 text-gray-600 border border-gray-100 flex items-center w-fit">
                        {status}
                    </span>
                );
        }
    };

    return (
        <DashboardLayout>
            <Header title="Application History" subtitle="View and download your previous bonafide requests" />
            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-50">
                <div className="max-w-5xl mx-auto bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 space-y-3">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                            <p className="text-sm text-gray-400">Loading history records...</p>
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="text-center py-20 px-6">
                            <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Icon name="history" size={32} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-700">No Applications Found</h3>
                            <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
                                You have not submitted any bonafide certificate requests yet.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/50 text-[11px] uppercase tracking-wider font-bold text-gray-400">
                                        <th className="px-6 py-4">Applied Date</th>
                                        <th className="px-6 py-4">Semester</th>
                                        <th className="px-6 py-4">Purpose / Reason</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Remarks</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm text-gray-600">
                                    {requests.map((request) => (
                                        <tr key={request._id} className="hover:bg-gray-50/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {new Date(request.appliedAt || request.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </td>
                                            <td className="px-6 py-4 font-mono font-medium">
                                                Sem {request.semester}
                                            </td>
                                            <td className="px-6 py-4 max-w-xs truncate">
                                                {request.reason}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(request.status)}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-400 max-w-xs">
                                                {request.status === 'REJECTED' && (
                                                    <span className="text-red-500">
                                                        Reason: {request.registrarRemarks || request.hodRemarks || 'Rejected'}
                                                    </span>
                                                )}
                                                {request.status === 'APPROVED' && (
                                                    <span className="text-emerald-600">
                                                        {request.registrarRemarks || 'Approved'}
                                                    </span>
                                                )}
                                                {request.status === 'PENDING_REGISTRAR' && (
                                                    <span className="text-blue-500">
                                                        HOD: {request.hodRemarks || 'Recommended'}
                                                    </span>
                                                )}
                                                {request.status === 'SUBMITTED' && (
                                                    <span>Awaiting initial review</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                {request.status === 'APPROVED' ? (
                                                    <button
                                                        onClick={() => handleDownload(request)}
                                                        className="inline-flex items-center space-x-1 px-3.5 py-1.5 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary-700 transition-colors shadow-sm shadow-primary/10"
                                                    >
                                                        <Icon name="download" size={14} />
                                                        <span>Download PDF</span>
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-gray-400">Not Available</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default RequestHistory;
