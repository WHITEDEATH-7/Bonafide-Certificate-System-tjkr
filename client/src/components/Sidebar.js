import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SidebarContext } from './DashboardLayout';
import Icon from './Icon';

const Sidebar = () => {
    const { user, logout, isStudent } = useAuth();
    const navigate = useNavigate();
    const { sidebarOpen, setSidebarOpen } = useContext(SidebarContext) || {};
    const isRegistrar = user?.role === 'registrar';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Student menu items
    const studentMenuItems = [
        { icon: 'dashboard', label: 'Dashboard', path: '/dashboard' },
        { icon: 'person', label: 'My Profile', path: '/profile' },
        { icon: 'history', label: 'History', path: '/history' },
        { icon: 'help', label: 'Support', path: '/support' },
    ];

    // Admin menu items
    const adminMenuItems = [
        { icon: 'dashboard', label: 'Dashboard', path: '/admin' },
        //{ icon: 'task_alt', label: user?.role === 'hod' ? 'Approvals' : 'Pending Approvals', path: '/admin/approvals' },
        { icon: 'description', label: 'Issued Certificates', path: '/admin/issued' },
        { icon: 'history', label: 'Audit Logs', path: '/admin/logs' },
        { icon: 'settings', label: 'System Settings', path: '/admin/settings' },
    ];

    const menuItems = isStudent ? studentMenuItems : adminMenuItems;

    // Registrar uses dark gold theme, others use white
    const sidebarBg = isRegistrar ? 'bg-registrar-bg' : 'bg-white';
    const borderColor = isRegistrar ? 'border-registrar-border' : 'border-gray-200';
    const logoIconBg = isRegistrar ? 'bg-gold' : 'bg-primary';
    const titleColor = isRegistrar ? 'text-gold' : 'text-gray-800';
    const subtitleColor = isRegistrar ? 'text-gray-500' : 'text-gray-400';
    const labelColor = isRegistrar ? 'text-gray-500' : 'text-gray-400';
    const activeClasses = isRegistrar
        ? 'bg-registrar-card text-gold font-semibold border-l-2 border-gold'
        : 'bg-primary-50 text-primary font-semibold';
    const inactiveClasses = isRegistrar
        ? 'text-gray-400 hover:bg-registrar-card hover:text-gold'
        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700';

    return (
        <>
            {/* Mobile Sidebar Backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setSidebarOpen && setSidebarOpen(false)}
                />
            )}

            <div className={`
                fixed inset-y-0 left-0 z-50 lg:static lg:translate-x-0 
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
                w-64 ${sidebarBg} border-r ${borderColor} flex flex-col h-screen 
                transition-transform duration-300 ease-in-out
            `}>
                {/* Logo */}
                <div className={`px-6 py-5 border-b ${borderColor}`}>
                    <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 ${logoIconBg} rounded-xl flex items-center justify-center shadow-sm`}>
                            <Icon name="school" size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className={`font-bold text-[14px] ${titleColor} leading-tight`}>
                                {isStudent ? 'GEC Modasa' : user?.role === 'hod' ? 'GEC Modasa (HOD)' : 'GEC Modasa (Reg)'}
                            </h1>
                            <p className={`text-[9px] font-semibold tracking-[0.15em] ${subtitleColor} uppercase`}>
                                {isStudent ? 'STUDENT PORTAL' : 'SECURE ADMIN'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Menu Items */}
                <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                    <p className={`text-[10px] font-semibold ${labelColor} uppercase tracking-[0.12em] px-4 mb-3`}>
                        Main Menu
                    </p>
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/admin' || item.path === '/dashboard'}
                            onClick={() => setSidebarOpen && setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-[13px] ${isActive ? activeClasses : inactiveClasses
                                }`
                            }
                        >
                            <Icon name={item.icon} size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* User Info & Logout */}
                <div className={`px-4 py-4 border-t ${borderColor}`}>
                    <div className="flex items-center space-x-3 mb-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${isRegistrar ? 'bg-gold/20 text-gold' : 'bg-primary/10 text-primary'
                            }`}>
                            <span className="text-sm font-bold">{user?.name?.charAt(0)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold truncate ${isRegistrar ? 'text-gray-200' : 'text-gray-800'}`}>
                                {user?.name}
                            </p>
                            <p className={`text-xs truncate ${isRegistrar ? 'text-gray-500' : 'text-gray-400'}`}>
                                {user?.enrollmentId || user?.department}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className={`w-full flex items-center justify-center space-x-2 px-4 py-2 text-sm rounded-lg transition-all duration-200 ${isRegistrar
                            ? 'text-red-400 hover:bg-red-500/10 border border-registrar-border'
                            : 'text-red-500 hover:bg-red-50 border border-gray-200'
                            }`}
                    >
                        <Icon name="logout" size={18} />
                        <span className="font-medium">Sign Out</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
