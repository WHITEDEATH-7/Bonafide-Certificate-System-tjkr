import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
    GraduationCap,
    ShieldCheck,
    Users,
    Clock,
    FileText,
    Eye,
    EyeOff,
    Lock,
    User,
    CheckCircle2,
    AlertCircle,
    Loader2
} from 'lucide-react';

const Login = () => {
    const [enrollmentId, setEnrollmentId] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState('student');
    const [rememberMe, setRememberMe] = useState(false);

    // Explicit validation message states for UI display
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        const result = await login(enrollmentId, password, role);

        if (result.success) {
            setSuccessMessage('Successfully authenticated! Redirecting to your dashboard...');
            toast.success('Login successful!');

            setTimeout(() => {
                const user = JSON.parse(localStorage.getItem('user'));
                if (user.role === 'student') {
                    navigate('/dashboard');
                } else {
                    navigate('/admin');
                }
            }, 1000);
        } else {
            setErrorMessage(result.message || 'Invalid ID Number or Password. Please try again.');
            toast.error(result.message || 'Login failed');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex font-inter bg-bgWarm">
            {/* Left Hero Section (60%) */}
            <div className="hidden lg:flex lg:w-3/5 relative bg-primary text-white flex-col justify-between p-16 overflow-hidden border-r border-primary-700">
                {/* Background Institutional Pattern */}
                <div className="absolute inset-0">
                    <div className="absolute top-20 -left-16 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-40 right-10 w-[450px] h-[450px] bg-secondary-500/15 rounded-full blur-3xl"></div>
                    <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-gold-400/5 rounded-full blur-2xl"></div>
                    {/* Subtle grid lines */}
                    <div className="absolute inset-0 opacity-[0.02]" style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
                        backgroundSize: '50px 50px'
                    }}></div>
                </div>

                {/* Top College Header */}
                <div className="relative z-10">
                    <div className="flex items-center space-x-4">
                        <div className="w-20 h-20 bg-white p-2 rounded-2xl shadow-xl flex items-center justify-center border-2 border-gold/40 transition-transform duration-300 hover:scale-105">
                            <img
                                src="/images/gec_logo_mono.png"
                                alt="GEC Modasa Logo"
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-white leading-tight">
                                Government Engineering College, Modasa
                            </h1>
                            <p className="text-xs text-gold font-medium tracking-wider uppercase mt-0.5">
                                Digital Academic Services Portal
                            </p>
                        </div>
                    </div>
                </div>

                {/* Center Core Features */}
                <div className="relative z-10 my-auto max-w-2xl space-y-8">
                    <div className="space-y-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gold-500/10 text-gold border border-gold-500/20">
                            Official Institution Portal
                        </span>
                        <h2 className="text-4.5xl font-extrabold leading-tight tracking-tight">
                            Secure academic platform for certificate requests, verification workflows, approvals, and digital document management.
                        </h2>
                    </div>

                    {/* Elegant Features Grid */}
                    <div className="grid grid-cols-2 gap-6 pt-4">
                        {/* Feature 1 */}
                        <div className="p-5 bg-white/[0.03] border border-white/10 rounded-2xl hover:border-gold-500/30 transition-all duration-300 group">
                            <div className="w-10 h-10 bg-gold-500/10 text-gold rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                                <FileText size={20} />
                            </div>
                            <h3 className="font-bold text-sm text-white">Bonafide Certificate Requests</h3>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                Request and track your digital bonafide certificates.
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="p-5 bg-white/[0.03] border border-white/10 rounded-2xl hover:border-gold-500/30 transition-all duration-300 group">
                            <div className="w-10 h-10 bg-gold-500/10 text-gold rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                                <ShieldCheck size={20} />
                            </div>
                            <h3 className="font-bold text-sm text-white">Academic Verification</h3>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                Secure online verification for external agencies.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="p-5 bg-white/[0.03] border border-white/10 rounded-2xl hover:border-gold-500/30 transition-all duration-300 group">
                            <div className="w-10 h-10 bg-gold-500/10 text-gold rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                                <Users size={20} />
                            </div>
                            <h3 className="font-bold text-sm text-white">Faculty Approval Workflow</h3>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                Multi-level digital approval chain for faculty.
                            </p>
                        </div>

                        {/* Feature 4 */}
                        <div className="p-5 bg-white/[0.03] border border-white/10 rounded-2xl hover:border-gold-500/30 transition-all duration-300 group">
                            <div className="w-10 h-10 bg-gold-500/10 text-gold rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                                <Clock size={20} />
                            </div>
                            <h3 className="font-bold text-sm text-white">Digital Document Tracking</h3>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                End-to-end visibility of document status.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Bottom Left Footer */}
                <div className="relative z-10 border-t border-white/10 pt-6">
                    <p className="text-xs text-slate-400">
                        © 2025 Government Engineering College, Modasa. All Rights Reserved.
                    </p>
                </div>
            </div>

            {/* Right Form Section (40%) */}
            <div className="flex-1 flex flex-col justify-between p-8 bg-bgWarm">
                {/* Header/Logo for Mobile View */}
                <div className="lg:hidden flex flex-col items-center text-center mt-4 mb-6">
                    <div className="w-14 h-14 bg-white p-2 rounded-2xl shadow-md flex items-center justify-center mb-3 border border-gold-500/20">
                        <img src="/images/gec_logo_mono.png" alt="GEC Modasa Logo" className="w-full h-full object-contain" />
                    </div>
                    <h1 className="text-lg font-bold text-primary">
                        Government Engineering College, Modasa
                    </h1>
                    <p className="text-xs text-gold-600 font-semibold uppercase tracking-wider mt-0.5">
                        Digital Academic Services Portal
                    </p>
                </div>

                {/* Main Auth Form Card */}
                <div className="my-auto w-full max-w-md mx-auto">
                    <div className="bg-white rounded-2xl shadow-xl shadow-primary/5 border border-slate-100 p-8 md:p-10 transition-shadow duration-300 hover:shadow-2xl hover:shadow-primary/10">
                        <div className="mb-6">
                            <h2 className="text-2xl font-extrabold text-primary tracking-tight">
                                Welcome to the GEC Modasa Portal
                            </h2>
                            <p className="text-sm text-secondary-500 mt-1.5 leading-relaxed">
                                Sign in to access your digital academic services.
                            </p>
                        </div>

                        {/* Role Selector Tabs */}
                        <div className="flex bg-slate-50 border border-slate-100 rounded-xl p-1 mb-6">
                            <button
                                type="button"
                                onClick={() => { setRole('student'); setErrorMessage(''); setSuccessMessage(''); }}
                                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all duration-300 flex items-center justify-center space-x-1.5 ${role === 'student'
                                    ? 'bg-primary text-white shadow-md'
                                    : 'text-secondary-500 hover:text-primary-700'
                                    }`}
                            >
                                <GraduationCap size={16} />
                                <span>Student</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setRole('faculty'); setErrorMessage(''); setSuccessMessage(''); }}
                                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all duration-300 flex items-center justify-center space-x-1.5 ${role === 'faculty'
                                    ? 'bg-primary text-white shadow-md'
                                    : 'text-secondary-500 hover:text-primary-700'
                                    }`}
                            >
                                <Users size={16} />
                                <span>Faculty</span>
                            </button>
                        </div>

                        {role === 'faculty' && (
                            <p className="text-[11px] text-gold-600 font-medium bg-gold-50 border border-gold-200/50 rounded-lg py-1.5 px-3 mb-4 text-center">
                                Supports HOD/Registrar roles
                            </p>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Enrollment ID */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-secondary-500 uppercase tracking-wider">
                                    ID Number
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <User size={18} />
                                    </span>
                                    <input
                                        type="text"
                                        value={enrollmentId}
                                        onChange={(e) => setEnrollmentId(e.target.value.toUpperCase())}
                                        className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 outline-none placeholder-slate-400 font-medium"
                                        placeholder={role === 'student' ? 'Enrollment ID' : 'Faculty ID'}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-secondary-500 uppercase tracking-wider">
                                    Password
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <Lock size={18} />
                                    </span>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 outline-none placeholder-slate-400"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors focus:outline-none"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Remember / Forgot */}
                            <div className="flex items-center justify-between pt-1">
                                <label className="flex items-center space-x-2 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/20 cursor-pointer"
                                    />
                                    <span className="text-xs font-semibold text-secondary-500">Remember me</span>
                                </label>
                                <Link to="/forgot-password" className="text-xs text-primary hover:text-primary-700 font-bold transition-colors">
                                    Forgot password?
                                </Link>
                            </div>

                            {/* Success & Error Alert Messages */}
                            {successMessage && (
                                <div className="flex items-start space-x-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-emerald-800 text-xs animate-fade-in">
                                    <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                                    <span className="font-semibold">{successMessage}</span>
                                </div>
                            )}

                            {errorMessage && (
                                <div className="flex items-start space-x-2 bg-red-50 border border-red-200 rounded-xl p-3 text-errorRed text-xs animate-fade-in">
                                    <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                                    <span className="font-semibold">{errorMessage}</span>
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary-700 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-primary/10 flex items-center justify-center space-x-2 cursor-pointer text-sm"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="animate-spin" size={18} />
                                        <span>Signing in...</span>
                                    </>
                                ) : (
                                    <span>Sign In</span>
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Footer Links (Responsive) */}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-semibold text-secondary-400">
                    <p className="lg:hidden text-center text-slate-400">
                        © 2025 Government Engineering College, Modasa.
                    </p>
                    <div className="flex items-center space-x-4">
                        <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
                        <span>•</span>
                        <a href="mailto:sts@gecmodasa.ac.in" className="hover:text-primary transition-colors">Contact Support</a>
                        <span>•</span>
                        <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
