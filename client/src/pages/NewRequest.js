import React, { useState } from 'react';
import Icon from '../components/Icon';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';
import axios from '../utils/axios';
import toast from 'react-hot-toast';

const NewRequest = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        fatherName: '',
        semester: '',
        phoneNumber: '',
        reason: '',
        receipt: null
    });

    const user = JSON.parse(localStorage.getItem('user'));

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('File size must be less than 5MB');
                return;
            }
            setFormData(prev => ({ ...prev, receipt: file }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            data.append('fatherName', formData.fatherName);
            data.append('semester', formData.semester);
            data.append('phoneNumber', formData.phoneNumber);
            data.append('reason', formData.reason);
            if (formData.receipt) {
                data.append('receipt', formData.receipt);
            }

            await axios.post('/requests/create', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success('Application submitted successfully!');
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        { num: 1, label: 'Information' },
        { num: 2, label: 'Documents' },
        { num: 3, label: 'Review & Submit' },
    ];

    return (
        <DashboardLayout>
            <Header
                title="Bonafide Certificate Request"
                subtitle="Official application for student verification"
            />

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-gray-50">
                <div className="max-w-5xl mx-auto">
                    {/* Progress Steps */}
                    <div className="mb-8">
                        <div className="flex items-center justify-center space-x-2">
                            {steps.map((s, idx) => (
                                <React.Fragment key={s.num}>
                                    <div className="flex items-center space-x-1.5">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${step >= s.num
                                            ? 'bg-primary text-white shadow-md shadow-primary/20'
                                            : 'bg-gray-200 text-gray-500'
                                            }`}>
                                            {step > s.num ? (
                                                <Icon name="check" size={16} />
                                            ) : s.num}
                                        </div>
                                        <span className={`text-sm font-medium hidden sm:inline ${step >= s.num ? 'text-primary' : 'text-gray-400'
                                            }`}>{s.label}</span>
                                    </div>
                                    {idx < steps.length - 1 && (
                                        <div className={`w-10 sm:w-20 h-0.5 rounded-full ${step > s.num ? 'bg-primary' : 'bg-gray-200'
                                            }`}></div>
                                    )}
                                </React.Fragment>
                            ))}
                        </div>
                        <p className="text-center text-xs text-gray-400 mt-3 font-medium uppercase tracking-wider">
                            Step {step} of {steps.length}: {steps[step - 1]?.label}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Form */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 animate-fade-in">
                                <form onSubmit={handleSubmit} className="space-y-8">
                                    {/* Personal Details */}
                                    <div>
                                        <div className="flex items-center space-x-2 mb-5">
                                            <Icon name="person" className="text-primary" size={22} />
                                            <h3 className="text-base font-bold text-gray-800">Personal Details</h3>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Full Name</label>
                                                <input
                                                    type="text"
                                                    value={user?.name || ''}
                                                    disabled
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Enrollment ID</label>
                                                <input
                                                    type="text"
                                                    value={user?.enrollmentId || ''}
                                                    disabled
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Father's Name</label>
                                                <input
                                                    type="text"
                                                    name="fatherName"
                                                    value={formData.fatherName}
                                                    onChange={handleChange}
                                                    placeholder="Robert Doe"
                                                    required
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                                                <div className="relative">
                                                    <Icon name="call" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                                    <input
                                                        type="tel"
                                                        name="phoneNumber"
                                                        value={formData.phoneNumber}
                                                        onChange={handleChange}
                                                        placeholder="+1 (555) 000-0000"
                                                        required
                                                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Current Semester</label>
                                                <select
                                                    name="semester"
                                                    value={formData.semester}
                                                    onChange={handleChange}
                                                    required
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                                >
                                                    <option value="">Select semester</option>
                                                    {[
                                                        { value: '1', label: 'I' },
                                                        { value: '2', label: 'II' },
                                                        { value: '3', label: 'III' },
                                                        { value: '4', label: 'IV' },
                                                        { value: '5', label: 'V' },
                                                        { value: '6', label: 'VI' },
                                                        { value: '7', label: 'VII' },
                                                        { value: '8', label: 'VIII' },
                                                    ].map(s => (
                                                        <option key={s.value} value={s.value}>
                                                            {s.label} Semester
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Department</label>
                                                <input
                                                    type="text"
                                                    value={user?.department || ''}
                                                    disabled
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Request Details */}
                                    <div>
                                        <div className="flex items-center space-x-2 mb-5">
                                            <Icon name="description" className="text-primary" size={22} />
                                            <h3 className="text-base font-bold text-gray-800">Request Details</h3>
                                        </div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Reason for Request</label>
                                        <textarea
                                            name="reason"
                                            value={formData.reason}
                                            onChange={handleChange}
                                            placeholder="Explain why you need the bonafide certificate (e.g., Passport application, Bank account, Internship)..."
                                            rows="4"
                                            required
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                                        ></textarea>
                                    </div>

                                    {/* Supporting Documents */}
                                    <div>
                                        <div className="flex items-center space-x-2 mb-5">
                                            <Icon name="upload_file" className="text-primary" size={22} />
                                            <h3 className="text-base font-bold text-gray-800">Supporting Documents</h3>
                                        </div>

                                        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-primary/40 transition-colors cursor-pointer group">
                                            <input type="file" id="receipt" accept="image/*,.pdf" onChange={handleFileChange} className="hidden" />
                                            <label htmlFor="receipt" className="cursor-pointer">
                                                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                                                    <Icon name="cloud_upload" className="text-primary" size={28} />
                                                </div>
                                                {formData.receipt ? (
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-800">{formData.receipt.name}</p>
                                                        <p className="text-xs text-emerald-600 mt-1">File selected • Click to change</p>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-700">Upload Fee Receipt or ID Card</p>
                                                        <p className="text-xs text-gray-400 mt-1">PNG, JPG, PDF up to 5MB</p>
                                                    </div>
                                                )}
                                            </label>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                        <button
                                            type="button"
                                            onClick={() => navigate('/dashboard')}
                                            className="px-6 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="px-8 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-primary/20 flex items-center space-x-2"
                                        >
                                            <span>{loading ? 'Submitting...' : 'Submit Application'}</span>
                                            {!loading && <Icon name="arrow_forward" size={18} />}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Right Sidebar - Status Tracker */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <h3 className="text-base font-bold text-gray-800 mb-5">Status Tracker</h3>
                                <div className="space-y-0">
                                    {[
                                        { label: 'Application Submitted', icon: 'check_circle', desc: 'Your request will be submitted', active: true },
                                        { label: 'Pending Approval', icon: 'hourglass_empty', desc: 'HOD & Registrar review', active: false },
                                        { label: 'Ready for Download', icon: 'download', desc: 'Certificate available', active: false },
                                    ].map((item, idx) => (
                                        <div key={idx} className="flex space-x-3">
                                            <div className="flex flex-col items-center">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${item.active ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'
                                                    }`}>
                                                    <Icon name={item.icon} size={16} />
                                                </div>
                                                {idx < 2 && (
                                                    <div className="w-0.5 h-10 bg-gray-200 my-1"></div>
                                                )}
                                            </div>
                                            <div className="pb-6">
                                                <p className={`text-sm font-semibold ${item.active ? 'text-gray-800' : 'text-gray-400'}`}>
                                                    {item.label}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Note */}
                            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
                                <div className="flex items-start space-x-3">
                                    <Icon name="info" className="text-primary flex-shrink-0" size={20} />
                                    <div>
                                        <p className="text-sm font-semibold text-blue-900 mb-1">Important Note</p>
                                        <p className="text-xs text-blue-700 leading-relaxed">
                                            Processing usually takes 3-5 business days. You'll receive a notification when your certificate is ready for download.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Help */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
                                <Icon name="support_agent" className="text-gray-300 mb-2 block mx-auto" size={32} />
                                <p className="text-sm text-gray-600">Need help?</p>
                                <Link to="/support" className="text-sm text-primary font-semibold hover:underline">Contact Registrar Office</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default NewRequest;
