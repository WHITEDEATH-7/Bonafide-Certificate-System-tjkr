import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { generateCertificatePDF } from '../utils/pdfGenerator';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';
import toast from 'react-hot-toast';
import axios from '../utils/axios';

const IssuedCertificates = () => {
    const { user, isRegistrar } = useAuth();
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [deptFilter, setDeptFilter] = useState('');

    useEffect(() => {
        const fetchIssued = async () => {
            try {
                const response = await axios.get('/admin/approved');
                if (response.data.success) {
                    setCertificates(response.data.requests);
                }
            } catch (error) {
                toast.error('Failed to load issued certificates list');
            } finally {
                setLoading(false);
            }
        };

        fetchIssued();
    }, []);

    const handleDownload = async (cert) => {
        try {
            await generateCertificatePDF(cert, cert.studentId);
            toast.success('Certificate PDF downloaded!');
        } catch (error) {
            console.error('PDF download error:', error);
            toast.error('Failed to generate PDF');
        }
    };

    // Filter certificates by search query (Enrollment ID or Name) and Department
    const filteredCerts = certificates.filter(c => {
        const student = c.studentId || {};
        const matchesSearch = 
            (student.enrollmentId || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (student.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (c.verificationId || '').toLowerCase().includes(searchQuery.toLowerCase());
            
        const matchesDept = deptFilter === '' || student.department === deptFilter;
        
        return matchesSearch && matchesDept;
    });

    // Unique list of departments from certificates (for filter dropdown)
    const departmentsList = Array.from(
        new Set(certificates.map(c => c.studentId?.department).filter(Boolean))
    );

    return (
        <DashboardLayout>
            <Header title="Issued Certificates" subtitle={user?.role === 'hod' ? `Search and download approved certificates for the ${user.department}` : 'Search and download all approved certificates across the institution'} />
            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-50">
                <div className="max-w-6xl mx-auto">
                    {/* Filter and Search Bar */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center">
                        {/* Search */}
                        <div className="relative flex-1 w-full">
                            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                placeholder="Search by Enrollment ID, Name, or Verification Code..."
                            />
                        </div>

                        {/* Department Dropdown (Only show for Registrar; HOD is locked to their department) */}
                        {user?.role === 'registrar' && (
                            <div className="w-full md:w-64">
                                <select
                                    value={deptFilter}
                                    onChange={(e) => setDeptFilter(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-all duration-200"
                                >
                                    <option value="">All Departments</option>
                                    {departmentsList.map(dept => (
                                        <option key={dept} value={dept}>{dept}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Table Card */}
                    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 space-y-3">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                                <p className="text-sm text-gray-400">Loading certificate records...</p>
                            </div>
                        ) : filteredCerts.length === 0 ? (
                            <div className="text-center py-20 px-6">
                                <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Icon name="badge" size={32} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-700">No Records Found</h3>
                                <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
                                    No approved or issued bonafide certificates match the criteria.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-gray-50/50 text-[11px] uppercase tracking-wider font-bold text-gray-400">
                                            <th className="px-6 py-4">Approved Date</th>
                                            <th className="px-6 py-4">Enrollment ID</th>
                                            <th className="px-6 py-4">Student Name</th>
                                            <th className="px-6 py-4">Department</th>
                                            <th className="px-6 py-4">Verification ID</th>
                                            {isRegistrar && (
                                                <th className="px-6 py-4 text-right">Certificate</th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 text-sm text-gray-600">
                                        {filteredCerts.map((cert) => (
                                            <tr key={cert._id} className="hover:bg-gray-50/30 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {new Date(cert.updatedAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </td>
                                                <td className="px-6 py-4 font-mono font-medium text-gray-800">
                                                    {cert.studentId?.enrollmentId}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-gray-700">
                                                    {cert.studentId?.name}
                                                </td>
                                                <td className="px-6 py-4 text-xs text-gray-500">
                                                    {cert.studentId?.department}
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs text-blue-600 font-bold">
                                                    {cert.verificationId || 'N/A'}
                                                </td>
                                                {isRegistrar && (
                                                    <td className="px-6 py-4 text-right whitespace-nowrap">
                                                        <button
                                                            onClick={() => handleDownload(cert)}
                                                            className="inline-flex items-center space-x-1 px-3 py-1.5 bg-primary/10 text-primary text-xs font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors"
                                                        >
                                                            <Icon name="download" size={14} />
                                                            <span>Download PDF</span>
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default IssuedCertificates;
