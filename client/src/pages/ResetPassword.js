import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Icon from '../components/Icon';

const ResetPassword = () => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { updateFirstTimePassword, logout } = useAuth();
    const navigate = useNavigate();

    // Password validations
    const isMinLength = newPassword.length >= 6;
    const hasNumber = /\d/.test(newPassword);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
    const passwordsMatch = newPassword === confirmPassword && confirmPassword !== '';

    // Calculate strength percentage
    const getStrengthPercentage = () => {
        if (newPassword.length === 0) return 0;
        let score = 0;
        if (isMinLength) score += 34;
        if (hasNumber) score += 33;
        if (hasSpecialChar) score += 33;
        return score;
    };

    const getStrengthColor = () => {
        const percentage = getStrengthPercentage();
        if (percentage <= 34) return 'bg-red-500';
        if (percentage <= 67) return 'bg-amber-500';
        return 'bg-emerald-500';
    };

    const getStrengthLabel = () => {
        const percentage = getStrengthPercentage();
        if (percentage === 0) return '';
        if (percentage <= 34) return 'Weak';
        if (percentage <= 67) return 'Medium';
        return 'Strong';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isMinLength) {
            toast.error('Password must be at least 6 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setLoading(true);

        const result = await updateFirstTimePassword(newPassword);

        if (result.success) {
            toast.success('Password updated successfully! Welcome to your dashboard.');
            navigate('/dashboard', { replace: true });
        } else {
            toast.error(result.message || 'Failed to update password');
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen flex font-inter bg-bgWarm text-charcoal">
            {/* Left Hero Section (Same style as Login) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-primary text-white flex-col justify-between p-12 overflow-hidden border-r border-primary-700">
                <div className="absolute inset-0">
                    <div className="absolute top-20 -left-16 w-72 h-72 bg-gold-500/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-32 right-10 w-96 h-96 bg-secondary-500/15 rounded-full blur-3xl"></div>
                    <div className="absolute inset-0 opacity-[0.02]" style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
                        backgroundSize: '60px 60px'
                    }}></div>
                </div>

                <div className="relative z-10">
                    <div className="flex items-center space-x-3">
                        <div className="w-11 h-11 bg-white p-2 rounded-xl flex items-center justify-center border border-gold-500/20">
                            <img src="/images/gec_logo_mono.png" alt="GEC Modasa Logo" className="w-full h-full object-contain" />
                        </div>
                        <div>
                            <h1 className="text-sm font-bold tracking-tight text-white leading-tight">
                                Government Engineering College, Modasa
                            </h1>
                            <p className="text-[9px] text-gold tracking-wider uppercase font-bold">
                                Digital Academic Services Portal
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 space-y-6">
                    <div>
                        <p className="text-xs font-semibold text-gold uppercase tracking-[0.2em] mb-3">Security Requirement</p>
                        <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white">
                            Secure Your Academic Portal.
                        </h2>
                        <p className="text-slate-300 mt-4 text-sm leading-relaxed max-w-md">
                            As this is your first time logging in, college policy requires you to change your temporary password to a strong, private one.
                        </p>
                    </div>

                    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 max-w-md">
                        <h4 className="text-sm font-bold text-white mb-2 flex items-center">
                            <Icon name="verified_user" size={20} className="text-gold mr-2" />
                            Password Policy
                        </h4>
                        <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-5 font-semibold">
                            <li>Must be at least 6 characters in length</li>
                            <li>Should include numbers and special characters</li>
                            <li>Must not match the temporary default password</li>
                        </ul>
                    </div>
                </div>

                <div className="relative z-10">
                    <p className="text-xs text-slate-400">© 2025 Government Engineering College, Modasa. All rights reserved.</p>
                </div>
            </div>

            {/* Right Reset Form Section */}
            <div className="flex-1 flex items-center justify-center p-8 bg-bgWarm">
                <div className="w-full max-w-md">
                    {/* Header/Logo */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="inline-flex items-center justify-center w-14 h-14 bg-white p-2 rounded-2xl mb-3 border border-gold-500/20">
                            <img src="/images/gec_logo_mono.png" alt="GEC Modasa Logo" className="w-full h-full object-contain" />
                        </div>
                        <h1 className="text-md font-bold text-primary">Government Engineering College, Modasa</h1>
                        <p className="text-[9px] text-gold-600 font-bold uppercase tracking-wider mt-0.5">Digital Academic Services Portal</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
                        <div className="mb-6">
                            <h2 className="text-2xl font-extrabold text-primary tracking-tight">Set New Password</h2>
                            <p className="text-sm text-secondary-500 mt-1">Please secure your account to continue</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* New Password */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-secondary-500 uppercase tracking-wider">New Password</label>
                                <div className="relative">
                                    <Icon name="lock_open" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 outline-none placeholder-slate-400"
                                        placeholder="Min 6 characters"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors focus:outline-none"
                                    >
                                        {showPassword ? <Icon name="visibility_off" size={18} /> : <Icon name="visibility" size={18} />}
                                    </button>
                                </div>

                                {/* Password Strength Meter */}
                                {newPassword.length > 0 && (
                                    <div className="mt-2.5 space-y-1.5 animate-fade-in">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-secondary-400">Strength:</span>
                                            <span className={`font-semibold ${
                                                getStrengthLabel() === 'Weak' ? 'text-red-500' :
                                                getStrengthLabel() === 'Medium' ? 'text-amber-500' : 'text-emerald-500'
                                            }`}>{getStrengthLabel()}</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                                                style={{ width: `${getStrengthPercentage()}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-secondary-500 uppercase tracking-wider">Confirm New Password</label>
                                <div className="relative">
                                    <Icon name="lock" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 outline-none placeholder-slate-400"
                                        placeholder="Confirm password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors focus:outline-none"
                                    >
                                        {showConfirmPassword ? <Icon name="visibility_off" size={18} /> : <Icon name="visibility" size={18} />}
                                    </button>
                                </div>

                                {/* Match indicator */}
                                {confirmPassword.length > 0 && (
                                    <div className="mt-2 flex items-center text-xs animate-fade-in">
                                        <span className="mr-1.5">
                                            {passwordsMatch ? (
                                                <Icon name="check_circle" size={16} className="text-successGreen" />
                                            ) : (
                                                <Icon name="cancel" size={16} className="text-errorRed" />
                                            )}
                                        </span>
                                        <span className={passwordsMatch ? 'text-successGreen font-bold' : 'text-errorRed font-bold'}>
                                            {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading || !passwordsMatch || !isMinLength}
                                className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary-700 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-primary/10 mt-2 cursor-pointer"
                            >
                                {loading ? 'Securing account...' : 'Update & Continue'}
                            </button>
                        </form>

                        {/* Sign out link */}
                        <div className="mt-4 text-center">
                            <button
                                type="button"
                                onClick={() => {
                                    logout();
                                    navigate('/login');
                                }}
                                className="text-xs text-slate-400 hover:text-slate-600 transition-colors inline-flex items-center space-x-1.5 focus:outline-none"
                            >
                                <Icon name="logout" size={14} />
                                <span>Cancel & Log Out</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
