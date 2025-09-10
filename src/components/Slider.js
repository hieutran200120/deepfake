import React from 'react';

const Slider = ({ label, value, onChange, min, max, step = 1, showValue = true }) => {
    return (
        <div className="space-y-2">
        <div className="flex justify-between items-center">
            <label className="text-sm text-gray-300">{label}</label>
            {showValue && <span className="text-sm text-gray-400">{value}</span>}
        </div>
        <div className="relative">
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                style={{
                    background: `linear-gradient(to right, #f59e0b 0%, #f59e0b ${((value - min) / (max - min)) * 100}%, #4b5563 ${((value - min) / (max - min)) * 100}%, #4b5563 100%)`
                }}
            />
        </div>
    </div>
    );
};

export default Slider;