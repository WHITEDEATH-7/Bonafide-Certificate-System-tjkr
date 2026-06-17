import React, { createContext, useState } from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';

export const SidebarContext = createContext(null);

const DashboardLayout = ({ children }) => {
    const { user } = useAuth();
    const isRegistrar = user?.role === 'registrar';
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const toggleSidebar = () => setSidebarOpen(prev => !prev);

    return (
        <SidebarContext.Provider value={{ sidebarOpen, setSidebarOpen, toggleSidebar }}>
            <div className={`flex h-screen overflow-hidden ${isRegistrar ? 'bg-registrar-bg' : 'bg-gray-50'}`}>
                <Sidebar />
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    {children}
                </div>
            </div>
        </SidebarContext.Provider>
    );
};

export default DashboardLayout;
