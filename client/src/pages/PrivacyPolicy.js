import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-bgWarm flex flex-col font-inter text-charcoal">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 py-4 px-6 md:px-12 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/20">
                        <Icon name="school" size={22} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-primary tracking-tight">Government Engineering College, Modasa</h1>
                        <p className="text-[9px] text-gold-600 tracking-wider uppercase font-bold">Digital Academic Services Portal</p>
                    </div>
                </div>
                <Link to="/login" className="text-xs font-bold text-primary hover:text-primary-700 transition-colors flex items-center space-x-1">
                    <Icon name="arrow_back" size={16} />
                    <span>Back to Portal</span>
                </Link>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-12">
                <div className="bg-white rounded-2xl border border-gray-100 p-8 md:p-12 shadow-sm">
                    <div className="flex items-center space-x-3 mb-6">
                        <Icon name="policy" size={32} className="text-primary" />
                        <h2 className="text-3xl font-bold text-primary">Privacy Policy</h2>
                    </div>
                    
                    <p className="text-sm text-secondary-500 mb-8">
                        Last Updated: June 2026 • Government Engineering College, Modasa
                    </p>

                    <div className="space-y-8 text-secondary-500 text-sm leading-relaxed">
                        <section className="space-y-3">
                            <h3 className="text-lg font-bold text-primary flex items-center">
                                <Icon name="database" size={20} className="text-primary mr-2" />
                                1. Data Collection
                            </h3>
                            <p>
                                The Digital Academic Services Portal collects essential student information for identification and academic validation. This includes:
                            </p>
                            <ul className="list-disc pl-5 space-y-1 text-slate-500 font-medium">
                                <li>Enrollment Number / Roll Number</li>
                                <li>Full Name (as registered in College Records)</li>
                                <li>Academic Department & Semester</li>
                                <li>Email Address & Mobile Number</li>
                                <li>Certificate Application Details & Uploaded Supporting Documents (Fee receipts, etc.)</li>
                            </ul>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-lg font-bold text-primary flex items-center">
                                <Icon name="security_update_good" size={20} className="text-primary mr-2" />
                                2. How Data is Used
                            </h3>
                            <p>
                                Collected information is strictly utilized for the following core operations:
                            </p>
                            <ul className="list-disc pl-5 space-y-1 text-slate-500 font-medium">
                                <li>Secure student authentication and session management.</li>
                                <li>Bonafide certificate request verification by Heads of Departments (HODs) and the Registrar.</li>
                                <li>Printing authorized PDF certificates featuring official QR validation links.</li>
                                <li>Administrative communication regarding status updates or application corrections.</li>
                            </ul>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-lg font-bold text-primary flex items-center">
                                <Icon name="admin_panel_settings" size={20} className="text-primary mr-2" />
                                3. Access and Security
                            </h3>
                            <p>
                                Student records and document uploads are strictly protected:
                            </p>
                            <p className="text-slate-500 font-medium">
                                Data is accessible only to authorized college personnel (the respective Department HOD and the Registrar's Office) who require it to complete verification processes. We maintain strict digital guards to prevent unauthorized database access.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-lg font-bold text-primary flex items-center">
                                <Icon name="share" size={20} className="text-primary mr-2" />
                                4. Third-Party Sharing
                            </h3>
                            <p className="text-slate-500 font-medium">
                                Personal information and document attachments will not be shared with external third parties under any circumstances, except when required by state/national law, statutory audits, or explicitly authorized by the institute’s executive administration.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-lg font-bold text-primary flex items-center">
                                <Icon name="key" size={20} className="text-primary mr-2" />
                                5. User Responsibility
                            </h3>
                            <p className="text-slate-500 font-medium">
                                Students are fully responsible for protecting their private login credentials. Do not share your password with peers. If you suspect your account has been accessed without authorization, please use the <strong>Forgot Password</strong> page to reset your credentials immediately or contact support.
                            </p>
                        </section>
                    </div>

                    <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center text-xs text-slate-400 gap-4">
                        <p>© 2025 Government Engineering College, Modasa. All rights reserved.</p>
                        <div className="flex space-x-4 font-semibold">
                            <Link to="/terms" className="hover:text-primary">Terms of Service</Link>
                            <span>•</span>
                            <a href="mailto:sts@gecmodasa.ac.in" className="hover:text-primary">Support: sts@gecmodasa.ac.in</a>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PrivacyPolicy;
