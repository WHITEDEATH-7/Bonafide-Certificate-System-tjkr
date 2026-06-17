import React, { useContext } from 'react';
import { useAuth } from '../context/AuthContext';
import { SidebarContext } from './DashboardLayout';
import Icon from './Icon';

const Header = ({ title, subtitle, showSearch = false, searchVal = '', onSearchChange }) => {
    const { user } = useAuth();
    const { toggleSidebar } = useContext(SidebarContext) || {};
    const isRegistrar = user?.role === 'registrar';

    return (
        <header className={`px-4 md:px-8 py-4 border-b ${isRegistrar
            ? 'bg-registrar-card border-registrar-border'
            : 'bg-white border-gray-200'
            }`}>
            <div className="flex items-center justify-between">
                {/* Title Section with Hamburger */}
                <div className="flex items-center space-x-3">
                    {toggleSidebar && (
                        <button
                            onClick={toggleSidebar}
                            className={`lg:hidden p-2 -ml-2 rounded-lg transition-all duration-200 ${isRegistrar
                                ? 'text-gray-400 hover:bg-registrar-border/50 hover:text-white'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                            }`}
                        >
                            <Icon name="menu" size={24} className={isRegistrar ? 'text-gray-400' : 'text-gray-500'} />
                        </button>
                    )}
                    <div>
                        <h1 className={`text-lg md:text-xl font-bold ${isRegistrar ? 'text-white' : 'text-gray-800'}`}>
                            {title}
                        </h1>
                        {subtitle && (
                            <p className={`text-[11px] md:text-sm mt-0.5 ${isRegistrar ? 'text-gray-400' : 'text-gray-500'}`}>
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center space-x-3">
                    {/* Search Bar */}
                    {showSearch && (
                        <div className="relative">
                            <Icon name="search" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={searchVal}
                                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                                placeholder="Search..."
                                className={`pl-10 pr-4 py-2 w-32 sm:w-48 md:w-72 rounded-lg text-sm transition-all duration-200 ${isRegistrar
                                    ? 'bg-registrar-bg border border-registrar-border text-gray-300 placeholder-gray-500 focus:border-gold focus:ring-1 focus:ring-gold/30'
                                    : 'border border-gray-300 text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary'
                                    }`}
                            />
                        </div>
                    )}

                    {/* Notification Bell */}
                    {/* <button className={`relative p-2 rounded-lg transition-all duration-200 ${isRegistrar
                            ? 'text-gray-400 hover:bg-registrar-border/50'
                            : 'text-gray-500 hover:bg-gray-100'
                        }`}>
                        <Icon name="notifications" size={22} />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                    </button> */}

                    {/* Divider */}
                    <div className={`h-8 w-px ${isRegistrar ? 'bg-registrar-border' : 'bg-gray-200'}`}></div>

                    {/* User Avatar */}
                    <div className="flex items-center space-x-3">
                        <div className="text-right hidden sm:block">
                            <p className={`text-sm font-semibold ${isRegistrar ? 'text-white' : 'text-gray-800'}`}>
                                {user?.name}
                            </p>
                            <p className={`text-xs capitalize ${isRegistrar ? 'text-gold' : 'text-gray-400'}`}>
                                {user?.role === 'registrar' ? 'University Registrar' : user?.role}
                            </p>
                        </div>
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white ${isRegistrar
                            ? 'bg-gradient-to-br from-gold to-gold-600'
                            : 'bg-gradient-to-br from-primary to-blue-600'
                            }`}>
                            {user?.name?.charAt(0)}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
