import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';
import toast from 'react-hot-toast';
import axios from '../utils/axios';

const SystemSettings = () => {
    // Academic configuration states
    const [academicYear, setAcademicYear] = useState('2025-26');
    const [activeSemesters, setActiveSemesters] = useState('Even Semesters (2, 4, 6, 8)');
    const [allowSubmissions, setAllowSubmissions] = useState(true);
    const [maxApplications, setMaxApplications] = useState(3);

    // Support contact states
    const [email, setEmail] = useState('sts@gecmodasa.ac.in');
    const [phone, setPhone] = useState('02774-242633');

    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    // Load settings from DB on mount
    useEffect(() => {
        const loadSettings = async () => {
            try {
                const res = await axios.get('/admin/settings');
                if (res.data.success && res.data.settings) {
                    const s = res.data.settings;
                    setAcademicYear(s.academicYear || '2025-26');
                    setAllowSubmissions(s.allowSubmissions !== undefined ? s.allowSubmissions : true);
                    setMaxApplications(s.maxApplicationsPerStudent || 3);
                }
            } catch (error) {
                toast.error('Failed to load settings');
            } finally {
                setLoading(false);
            }
        };
        loadSettings();
    }, []);

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await axios.put('/admin/settings', {
                maxApplicationsPerStudent: maxApplications,
                allowSubmissions,
                academicYear
            });
            if (res.data.success) {
                toast.success('System configuration saved successfully!');
            } else {
                toast.error(res.data.message || 'Save failed');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout>
            <Header title="System Settings" subtitle="Configure global administrative and academic parameters" />
            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-50">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                    </div>
                ) : (
                <form onSubmit={handleSaveSettings} className="max-w-4xl mx-auto space-y-6">
                    {/* Academic Parameters */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
                        <h3 className="text-md font-bold text-gray-800 border-b border-gray-100 pb-3 flex items-center">
                            <Icon name="school" className="text-primary mr-2" size={20} />
                            Academic Configuration
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Active Academic Year</label>
                                <input
                                    type="text"
                                    value={academicYear}
                                    onChange={(e) => setAcademicYear(e.target.value)}
                                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                    placeholder="e.g. 2025-26"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Active Semester Phase</label>
                                <select
                                    value={activeSemesters}
                                    onChange={(e) => setActiveSemesters(e.target.value)}
                                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-all duration-200"
                                >
                                    <option>Odd Semesters (1, 3, 5, 7)</option>
                                    <option>Even Semesters (2, 4, 6, 8)</option>
                                    <option>All Semesters (1-8)</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                            {/* Max requests */}
                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Max Applications Per Student (Per Semester)</label>
                                <input
                                    type="number"
                                    value={maxApplications}
                                    onChange={(e) => setMaxApplications(Number(e.target.value))}
                                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                    min="1"
                                    max="10"
                                    required
                                />
                                <p className="text-[11px] text-gray-400 mt-1">
                                    This limit is enforced per individual semester and resets for each new term, rather than being a limit for the entire degree.
                                </p>
                            </div>

                            {/* Toggle active state */}
                            <div className="flex items-center space-x-3 h-full pt-6">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={allowSubmissions}
                                        onChange={(e) => setAllowSubmissions(e.target.checked)}
                                        className="sr-only peer" 
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                    <span className="ml-3 text-sm font-semibold text-gray-700">Allow Student Request Submissions</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Support and System variables */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
                        <h3 className="text-md font-bold text-gray-800 border-b border-gray-100 pb-3 flex items-center">
                            <Icon name="contact_support" className="text-primary mr-2" size={20} />
                            Helpline & Support Coordinates
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Helpline Email (Student Section)</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                    placeholder="sts@gecmodasa.ac.in"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Helpline Phone</label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                    placeholder="02774-242633"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Save button */}
                    <div className="flex justify-end animate-fade-in">
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-700 active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-primary/20"
                        >
                            {saving ? 'Saving Settings...' : 'Save Configuration'}
                        </button>
                    </div>
                </form>
                )}
            </div>
        </DashboardLayout>
    );
};

export default SystemSettings;
