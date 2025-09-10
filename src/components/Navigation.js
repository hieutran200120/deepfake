import React from 'react';

const Navigation = ({ activeTab, onTabChange }) => {
    const tabs = [
        {
            id: 'txt2img',
            label: 'Gennerate',
        },
        {
            id: 'detect',
            label: 'Detect',
        },
    ];

    return (
        <nav className="flex border-b border-gray-700 bg-gray-800 shadow-sm">
            <div className="flex items-center px-6 space-x-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={`${
                            activeTab === tab.id
                                ? 'text-blue-400 border-blue-400'
                                : 'text-gray-400 border-transparent hover:text-gray-300'
                        } px-4 py-3 rounded-t-lg text-sm font-medium transition-all duration-200 flex items-center border-b-2 `}
                    >
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};

export default Navigation;
