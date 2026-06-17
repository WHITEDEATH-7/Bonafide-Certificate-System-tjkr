import React, { useState } from 'react';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import Header from '../components/Header';
import toast from 'react-hot-toast';
import axios from '../utils/axios';

const Profile = () => {
    const { user, setUser } = useAuth();
    
    // Profile Fields
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    
    // Password Change Fields
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    const [loading, setLoading] = useState(false);

    // Password validation logic
    const isMinLength = newPassword.length >= 6;
    const hasNumber = /\d/.test(newPassword);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
    const passwordsMatch = newPassword === confirmPassword && confirmPassword !== '';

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

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = { email, phone };
            if (newPassword) {
                if (!isMinLength) {
                    toast.error('New password must be at least 6 characters long');
                    setLoading(false);
                    return;
                }
                if (!passwordsMatch) {
                    toast.error('Passwords do not match');
                    setLoading(false);
                    return;
                }
                payload.newPassword = newPassword;
            }

            const response = await axios.put('/auth/profile', payload);

            if (response.data.success) {
                toast.success('Profile updated successfully!');
                const updatedUser = response.data.user;
                
                // Sync user session state
                if (setUser) {
                    setUser(updatedUser);
                }
                localStorage.setItem('user', JSON.stringify(updatedUser));
                
                // Clear password fields
                setNewPassword('');
                setConfirmPassword('');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <Header title="My Profile" subtitle="Manage your academic profile and contact details" />
            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-50">
                <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Card: Academic Details (Read Only) */}
                    <div className="lg:col-span-1 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
                        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4 font-bold text-2xl shadow-inner">
                            {user?.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'ST'}
                        </div>
                        <h2 className="text-lg font-bold text-gray-800 leading-tight">{user?.name}</h2>
                        <p className="text-xs text-primary font-semibold mt-1 uppercase tracking-wider">{user?.role}</p>

                        <div className="w-full border-t border-gray-100 mt-6 pt-5 text-left space-y-4">
                            <div>
                                <span className="block text-[10px] uppercase font-bold text-gray-400">Enrollment ID</span>
                                <span className="text-sm font-mono font-medium text-gray-700">{user?.enrollmentId}</span>
                            </div>
                            <div>
                                <span className="block text-[10px] uppercase font-bold text-gray-400">Department</span>
                                <span className="text-sm font-medium text-gray-700">{user?.department}</span>
                            </div>
                            <div>
                                <span className="block text-[10px] uppercase font-bold text-gray-400">Campus</span>
                                <span className="text-sm font-medium text-gray-700">GEC Modasa</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Card: Editable Fields & Password Reset */}
                    <div className="lg:col-span-2 space-y-6">
                        <form onSubmit={handleUpdateProfile} className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
                            <h3 className="text-md font-bold text-gray-800 border-b border-gray-100 pb-3 flex items-center">
                                <Icon name="contact_page" className="text-primary mr-2" size={20} />
                                Contact Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Email */}
                                <div>
                                    <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Email Address</label>
                                    <div className="relative">
                                        <Icon name="mail" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                            placeholder="email@example.com"
                                        />
                                    </div>
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Mobile Number</label>
                                    <div className="relative">
                                        <Icon name="phone_iphone" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                            placeholder="10-digit number"
                                            pattern="[0-9]{10}"
                                        />
                                    </div>
                                </div>
                            </div>

                            <h3 className="text-md font-bold text-gray-800 border-b border-gray-100 pb-3 pt-4 flex items-center">
                                <Icon name="lock_reset" className="text-primary mr-2" size={20} />
                                Security Settings (Optional Password Update)
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* New Password */}
                                <div>
                                    <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">New Password</label>
                                    <div className="relative">
                                        <Icon name="lock_open" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="w-full pl-10 pr-12 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                            placeholder="Leave blank to keep current"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                        >
                                            <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={18} />
                                        </button>
                                    </div>

                                    {/* Password strength bar */}
                                    {newPassword.length > 0 && (
                                        <div className="mt-2 space-y-1">
                                            <div className="flex justify-between items-center text-[10px]">
                                                <span className="text-gray-400">Strength:</span>
                                                <span className={`font-semibold ${
                                                    getStrengthLabel() === 'Weak' ? 'text-red-500' :
                                                    getStrengthLabel() === 'Medium' ? 'text-amber-500' : 'text-emerald-500'
                                                }`}>{getStrengthLabel()}</span>
                                            </div>
                                            <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                                                    style={{ width: `${getStrengthPercentage()}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Confirm New Password</label>
                                    <div className="relative">
                                        <Icon name="lock" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="w-full pl-10 pr-12 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                                            placeholder="Confirm new password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                        >
                                            <Icon name={showConfirmPassword ? 'visibility_off' : 'visibility'} size={18} />
                                        </button>
                                    </div>

                                    {/* Match indicator */}
                                    {newPassword.length > 0 && confirmPassword.length > 0 && (
                                        <div className="mt-1.5 flex items-center text-[11px]">
                                            <Icon name={passwordsMatch ? 'check_circle' : 'cancel'} className={`mr-1 ${passwordsMatch ? 'text-emerald-600' : 'text-red-500'}`} size={14} />
                                            <span className={passwordsMatch ? 'text-emerald-600' : 'text-red-500'}>
                                                {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="pt-4 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={loading || (newPassword.length > 0 && (!passwordsMatch || !isMinLength))}
                                    className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-700 active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-primary/20"
                                >
                                    {loading ? (
                                        <span className="flex items-center space-x-1.5">
                                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            <span>Saving Updates...</span>
                                        </span>
                                    ) : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Profile;
