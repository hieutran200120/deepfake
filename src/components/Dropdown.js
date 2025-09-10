import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const Dropdown = ({ value, onChange, options, placeholder = "Select option" }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm text-white flex items-center justify-between focus:border-blue-500 focus:outline-none"
            >
                <span>{value || placeholder}</span>
                <ChevronDown className="w-4 h-4" />
            </button>
            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-gray-700 border border-gray-600 rounded shadow-lg">
                    {options.map((option) => (
                        <button
                            key={option}
                            onClick={() => {
                                onChange(option);
                                setIsOpen(false);
                            }}
                            className="w-full px-3 py-2 text-sm text-white hover:bg-gray-600 text-left"
                        >
                            {option}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dropdown;
