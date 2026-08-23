import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

const TermsOfService = () => {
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
                        <Icon name="gavel" size={32} className="text-primary" />
                        <h2 className="text-3xl font-extrabold text-primary">Terms of Service</h2>
                    </div>
                    
                    <p className="text-sm text-secondary-500 mb-8">
                        Last Updated: June 2026 • Government Engineering College, Modasa
                    </p>

                    <div className="space-y-8 text-secondary-500 text-sm leading-relaxed">
                        <p>
                            Welcome to the GEC Modasa Digital Academic Services Portal. By accessing or using this portal, you agree to comply with and be bound by the following terms of use. Please review them carefully.
                        </p>

                        <section className="space-y-4">
                            <h3 className="text-lg font-bold text-primary flex items-center">
                                <Icon name="checklist" size={20} className="text-primary mr-2" />
                                User Commitments and Conduct
                            </h3>
                            <p>
                                By registering or logging in to the system, all users (students) explicitly agree to:
                            </p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50">
                                    <h4 className="font-bold text-primary flex items-center mb-1.5">
                                        <Icon name="check_circle" size={18} className="text-successGreen mr-2" />
                                        Data Accuracy
                                    </h4>
                                    <p className="text-xs text-secondary-400">Provide accurate, current, and authentic information in all request applications.</p>
                                </div>
                                <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50">
                                    <h4 className="font-bold text-primary flex items-center mb-1.5">
                                        <Icon name="check_circle" size={18} className="text-successGreen mr-2" />
                                        Proper System Use
                                    </h4>
                                    <p className="text-xs text-secondary-400">Use the portal exclusively for official academic and administrative certificate requests.</p>
                                </div>
                                <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50">
                                    <h4 className="font-bold text-primary flex items-center mb-1.5">
                                        <Icon name="check_circle" size={18} className="text-successGreen mr-2" />
                                        Document Integrity
                                    </h4>
                                    <p className="text-xs text-secondary-400">Upload only genuine and valid supporting attachments (e.g. actual admission receipts or fee vouchers).</p>
                                </div>
                                <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50">
                                    <h4 className="font-bold text-primary flex items-center mb-1.5">
                                        <Icon name="check_circle" size={18} className="text-successGreen mr-2" />
                                        System Rules
                                    </h4>
                                    <p className="text-xs text-secondary-400">Follow all official GEC Modasa institute rules and regulations governing student conduct.</p>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-lg font-bold text-primary flex items-center">
                                <Icon name="block" size={20} className="text-errorRed mr-2" />
                                Prohibited Actions
                            </h3>
                            <p>
                                Students must not attempt unauthorized access to any admin dashboard, other student records, database tables, or backend systems. Making fraudulent certificate requests, uploading forged receipts, or executing scripts to stress-test the portal is strictly prohibited.
                            </p>
                        </section>

                        <section className="bg-red-50 border border-red-100 rounded-2xl p-6 space-y-2">
                            <h4 className="text-md font-bold text-errorRed flex items-center">
                                <Icon name="warning" size={22} className="text-errorRed mr-2" />
                                Consequences of Misuse
                            </h4>
                            <p className="text-xs text-errorRed leading-relaxed font-medium">
                                Misuse of this system, including uploading forged files or trying to bypass HOD/Registrar verification loops, will result in immediate suspension of portal access. Furthermore, such violations will be reported to the college disciplinary committee for official action under GEC Modasa administrative codes.
                            </p>
                        </section>
                    </div>

                    <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center text-xs text-slate-400 gap-4">
                        <p>© 2025 Government Engineering College, Modasa. All rights reserved.</p>
                        <div className="flex space-x-4 font-semibold">
                            <Link to="/privacy" className="hover:text-primary">Privacy Policy</Link>
                            <span>•</span>
                            <a href="mailto:sts@gecmodasa.ac.in" className="hover:text-primary">Support: sts@gecmodasa.ac.in</a>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default TermsOfService;
