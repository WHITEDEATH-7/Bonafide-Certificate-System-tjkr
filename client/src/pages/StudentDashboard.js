import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';
import axios from '../utils/axios';
import toast from 'react-hot-toast';
import { generateCertificatePDF } from '../utils/pdfGenerator';

const StudentDashboard = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const response = await axios.get('/requests/my-requests');
            setRequests(response.data.requests || []);
        } catch (error) {
            console.error('Fetch requests error:', error);
            toast.error('Failed to fetch requests');
        } finally {
            setLoading(false);
        }
    };

    const getStatusStep = (status) => {
        const steps = { 'SUBMITTED': 1, 'PENDING_REGISTRAR': 2, 'APPROVED': 4, 'REJECTED': 0 };
        return steps[status] || 0;
    };

    const downloadCertificate = async (request) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            await generateCertificatePDF(request, user);
            toast.success('Certificate downloaded successfully!');
        } catch (error) {
            console.error('Download error:', error);
            toast.error('Failed to download certificate');
        }
    };

    const activeRequest = requests.find(r => r.status !== 'APPROVED' && r.status !== 'REJECTED');
    const user = JSON.parse(localStorage.getItem('user'));

    const stepperSteps = [
        { label: 'Submitted', icon: 'check_circle', step: 1 },
        { label: 'HOD Review', icon: 'hourglass_empty', step: 2 },
        { label: 'Registrar Review', icon: 'person_search', step: 3 },
        { label: 'Ready', icon: 'download', step: 4 },
    ];

    return (
        <DashboardLayout>
            <Header title="Dashboard" subtitle="Track your bonafide certificate requests" />

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-gray-50">
                {/* Welcome Section */}
                <div className="mb-8 animate-fade-in">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Welcome back, <span className="text-primary">{user?.name?.split(' ')[0]}</span>!
                    </h2>
                    <p className="text-gray-500 mt-1 text-sm">
                        {activeRequest ? 'You have one active certificate request in progress.' : 'No active requests at the moment.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Current Application Status */}
                        {activeRequest && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 animate-fade-in">
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h3 className="text-base font-bold text-gray-800">Current Application Status</h3>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            Request ID: <span className="font-mono">#{activeRequest._id?.slice(-8).toUpperCase()}</span>
                                        </p>
                                    </div>
                                    <span className="px-3 py-1 text-xs font-semibold text-primary bg-primary/10 rounded-full uppercase tracking-wider">
                                        Review Phase
                                    </span>
                                </div>

                                {/* Status Stepper */}
                                <div className="relative mt-4">
                                    <div className="flex items-center justify-between">
                                        {stepperSteps.map((s, idx) => (
                                            <React.Fragment key={s.label}>
                                                <div className="flex flex-col items-center flex-1 group">
                                                    <div className={`w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${getStatusStep(activeRequest.status) >= s.step
                                                        ? s.step === 4 ? 'bg-emerald-500 shadow-lg shadow-emerald-500/30' : 'bg-primary shadow-lg shadow-primary/20'
                                                        : 'bg-gray-100 border-2 border-gray-200'
                                                        }`}>
                                                        <Icon name={s.icon} size={22} className={getStatusStep(activeRequest.status) >= s.step ? 'text-white' : 'text-gray-400'} />
                                                    </div>
                                                    <p className={`text-[9px] sm:text-xs font-semibold mt-2 text-center ${getStatusStep(activeRequest.status) >= s.step
                                                        ? s.step === 4 ? 'text-emerald-600' : 'text-primary'
                                                        : 'text-gray-400'
                                                        }`}>{s.label}</p>
                                                    <p className="text-[8px] sm:text-[10px] text-gray-400 mt-0.5 text-center">
                                                        {s.step === 1 ? new Date(activeRequest.appliedAt).toLocaleDateString() :
                                                            getStatusStep(activeRequest.status) >= s.step ? 'Completed' : 'Pending'}
                                                    </p>
                                                </div>
                                                {idx < stepperSteps.length - 1 && (
                                                    <div className={`flex-1 h-0.5 mx-1 rounded-full transition-all duration-500 ${getStatusStep(activeRequest.status) > s.step
                                                        ? 'bg-primary' : 'bg-gray-200'
                                                        }`}></div>
                                                )}
                                            </React.Fragment>
                                        ))}
                                    </div>
                                </div>

                                {/* Info Banner */}
                                <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start space-x-3">
                                    <Icon name="info" size={20} className="text-primary flex-shrink-0 mt-0.5" />
                                    <p className="text-sm text-blue-800">
                                        Average processing time for HOD review is <strong>2 business days</strong>.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* New Request Button */}
                        <button
                            onClick={() => navigate('/new-request')}
                            className="w-full bg-primary text-white py-4 rounded-2xl font-semibold hover:bg-primary-700 active:scale-[0.99] transition-all duration-200 flex items-center justify-center space-x-2 shadow-sm shadow-primary/20 cursor-pointer"
                        >
                            <Icon name="add_circle" size={22} />
                            <span>New Bonafide Request</span>
                        </button>

                        {/* Recent Activity */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-base font-bold text-gray-800">Recent Activity</h3>
                            </div>

                            <div className="space-y-4">
                                {requests.slice(0, 4).map((request) => (
                                    <div key={request._id} className="flex items-center space-x-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${request.status === 'APPROVED' ? 'bg-emerald-100' :
                                            request.status === 'REJECTED' ? 'bg-red-100' :
                                                'bg-blue-100'
                                            }`}>
                                            <Icon name={request.status === 'APPROVED' ? 'check_circle' :
                                                request.status === 'REJECTED' ? 'cancel' :
                                                    'description'} className={request.status === 'APPROVED' ? 'text-emerald-600' : request.status === 'REJECTED' ? 'text-red-500' : 'text-primary'} size={20} />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-800">
                                                {request.status === 'APPROVED' ? 'Certificate Approved' :
                                                    request.status === 'SUBMITTED' ? 'Application Submitted' :
                                                        request.status === 'REJECTED' ? 'Application Rejected' :
                                                            'Application In Review'}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {new Date(request.appliedAt).toLocaleDateString()} • {new Date(request.appliedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        {request.status === 'APPROVED' && (
                                            <button
                                                onClick={() => downloadCertificate(request)}
                                                className="px-3 py-1.5 bg-emerald-505 bg-emerald-500 text-white text-xs font-semibold rounded-lg hover:bg-emerald-600 active:scale-95 transition-all flex items-center space-x-1 cursor-pointer"
                                            >
                                                <Icon name="download" size={14} />
                                                <span>Download</span>
                                            </button>
                                        )}
                                    </div>
                                ))}

                                {requests.length === 0 && !loading && (
                                    <div className="text-center py-12">
                                        <Icon name="inbox" size={48} className="text-gray-300 mb-3 mx-auto" />
                                        <p className="text-gray-400 text-sm">No activity yet</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Sidebar */}
                    <div className="space-y-6">
                        {/* Need Help Card */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 animate-fade-in">
                            <h3 className="text-base font-bold text-gray-800 mb-1">Need Help?</h3>
                            <p className="text-sm text-gray-500 mb-5">Contact the Registrar Office for queries.</p>

                            <div className="space-y-3">
                                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                                        <Icon name="call" size={20} className="text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Phone Helpline</p>
                                        <p className="text-xs font-semibold text-gray-800">02774 242633</p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                                        <Icon name="mail" size={20} className="text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Support Email</p>
                                        <p className="text-xs font-semibold text-gray-800 truncate">sts@gecmodasa.ac.in</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                            <h3 className="text-base font-bold text-gray-800 mb-4">Your Stats</h3>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                                    <div className="flex items-center space-x-2">
                                        <Icon name="description" size={18} className="text-primary" />
                                        <span className="text-sm text-gray-700">Total Requests</span>
                                    </div>
                                    <span className="text-lg font-bold text-primary">{requests.length}</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl">
                                    <div className="flex items-center space-x-2">
                                        <Icon name="check_circle" size={18} className="text-emerald-600" />
                                        <span className="text-sm text-gray-700">Approved</span>
                                    </div>
                                    <span className="text-lg font-bold text-emerald-600">{requests.filter(r => r.status === 'APPROVED').length}</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                                    <div className="flex items-center space-x-2">
                                        <Icon name="pending" size={18} className="text-amber-600" />
                                        <span className="text-sm text-gray-700">Pending</span>
                                    </div>
                                    <span className="text-lg font-bold text-amber-600">{requests.filter(r => r.status !== 'APPROVED' && r.status !== 'REJECTED').length}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default StudentDashboard;
