import React from 'react';
import Navigation from './Navigation';

const Layout = ({ children, activeTab, onTabChange }) => {
    return (
        <div className="min-h-screen bg-gray-800 flex flex-col">
            <Navigation activeTab={activeTab} onTabChange={onTabChange} />
            <main className="flex-1 overflow-hidden">
                {children}
            </main>
        </div>
    );
};

export default Layout;
