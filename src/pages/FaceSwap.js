import React, { useState } from 'react';

const FaceSwap = ({ sharedState, updateSharedState }) => {
    const { prompt, sourceImage } = sharedState;
    
    const [processingMode, setProcessingMode] = useState('image');
    const [apiEndpoint, setApiEndpoint] = useState('http://localhost:7860');
    const [targetImage, setTargetImage] = useState(null);
    const [activeSettingsTab, setActiveSettingsTab] = useState('faceswap');
    const [cropSize, setCropSize] = useState('512');
    const [swapStrength, setSwapStrength] = useState(0.8);

    const handleImageUpload = (type, e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                if (type === 'source') {
                    updateSharedState({ sourceImage: e.target.result });
                } else {
                    setTargetImage(e.target.result);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="min-h-screen bg-gray-800 text-white">
            <div className="flex h-screen">
                {/* Left Panel - Controls and Inputs */}
                <div className="w-1/2 p-6 overflow-y-auto">
                    {/* Processing Mode */}
                    <div className="mb-6">
                        <h3 className="text-lg font-medium text-gray-300 mb-3">Processing Mode</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setProcessingMode('image')}
                                className={`p-4 rounded-lg border-2 transition-colors duration-200 flex flex-col items-center space-y-2 ${
                                    processingMode === 'image'
                                        ? 'bg-blue-600 border-blue-500 text-white'
                                        : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                <span className="text-2xl">🖼️</span>
                                <span className="font-medium">Image Swap</span>
                            </button>
                            <button
                                onClick={() => setProcessingMode('video')}
                                className={`p-4 rounded-lg border-2 transition-colors duration-200 flex flex-col items-center space-y-2 ${
                                    processingMode === 'video'
                                        ? 'bg-blue-600 border-blue-500 text-white'
                                        : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                <span className="text-2xl">📹</span>
                                <span className="font-medium">Video Swap</span>
                            </button>
                        </div>
                    </div>

                    {/* API Endpoint */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            SimSwap API Endpoint
                        </label>
                        <input
                            type="text"
                            value={apiEndpoint}
                            onChange={(e) => setApiEndpoint(e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    {/* Image Upload Areas */}
                    <div className="space-y-6 mb-6">
                        {/* Source Image */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Source Image
                            </label>
                            <div className="text-xs text-gray-400 mb-2">Face to copy</div>
                            <div className="relative">
                                <div className="w-full h-48 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-gray-700 hover:bg-gray-600 transition-colors duration-200">
                                    {sourceImage ? (
                                        <img src={sourceImage} alt="Source" className="max-w-full max-h-full object-contain" />
                                    ) : (
                                        <>
                                            <span className="text-3xl mb-2">⬆️</span>
                                            <p className="text-gray-400 text-center">Click to upload source image</p>
                                        </>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleImageUpload('source', e)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <button className="absolute bottom-2 right-2 p-2 bg-gray-600 hover:bg-gray-700 rounded-md transition-colors duration-200">
                                    📋
                                </button>
                            </div>
                        </div>

                        {/* Target Image */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Target Image
                            </label>
                            <div className="text-xs text-gray-400 mb-2">Face to replace</div>
                            <div className="relative">
                                <div className="w-full h-48 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center bg-gray-700 hover:bg-gray-600 transition-colors duration-200">
                                    {targetImage ? (
                                        <img src={targetImage} alt="Target" className="max-w-full max-h-full object-contain" />
                                    ) : (
                                        <>
                                            <span className="text-3xl mb-2">⬆️</span>
                                            <p className="text-gray-400 text-center">Click to upload target image</p>
                                        </>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleImageUpload('target', e)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <button className="absolute bottom-2 right-2 p-2 bg-gray-600 hover:bg-gray-700 rounded-md transition-colors duration-200">
                                    📋
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Settings Tabs */}
                    <div className="border-b border-gray-600 mb-4">
                        <div className="flex space-x-1">
                            <button
                                onClick={() => setActiveSettingsTab('faceswap')}
                                className={`px-3 py-2 text-sm font-medium transition-colors duration-200 border-b-2 ${
                                    activeSettingsTab === 'faceswap'
                                        ? 'text-blue-400 border-blue-400'
                                        : 'text-gray-400 hover:text-gray-300 border-transparent'
                                }`}
                            >
                                Face Swap
                            </button>
                            <button
                                onClick={() => setActiveSettingsTab('settings')}
                                className={`px-3 py-2 text-sm font-medium transition-colors duration-200 border-b-2 ${
                                    activeSettingsTab === 'settings'
                                        ? 'text-blue-400 border-blue-400'
                                        : 'text-gray-400 hover:text-gray-300 border-transparent'
                                }`}
                            >
                                Settings
                            </button>
                        </div>
                    </div>

                    {/* Face Swap Settings */}
                    {activeSettingsTab === 'faceswap' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Crop Size
                                </label>
                                <select
                                    value={cropSize}
                                    onChange={(e) => setCropSize(e.target.value)}
                                    className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="256">256</option>
                                    <option value="512">512 (Recommended)</option>
                                    <option value="1024">1024</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Swap Strength
                                </label>
                                <input
                                    type="number"
                                    value={swapStrength}
                                    onChange={(e) => setSwapStrength(parseFloat(e.target.value))}
                                    min="0"
                                    max="1"
                                    step="0.1"
                                    className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Panel - Output and Generation */}
                <div className="w-1/2 p-6 border-l border-gray-700">
                    {/* Generate Button */}
                    <div className="mb-6">
                        <button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-6 rounded-md transition-colors duration-200 text-lg">
                            Generate Image
                        </button>
                    </div>

                    {/* Action Icons */}
                    <div className="flex justify-center space-x-4 mb-6">
                        <button className="p-3 bg-gray-600 hover:bg-gray-700 rounded-md transition-colors duration-200">
                            📁
                        </button>
                        <button className="p-3 bg-gray-600 hover:bg-gray-700 rounded-md transition-colors duration-200">
                            🔄
                        </button>
                        <button className="p-3 bg-gray-600 hover:bg-gray-700 rounded-md transition-colors duration-200">
                            ⬇️
                        </button>
                        <button className="p-3 bg-gray-600 hover:bg-gray-700 rounded-md transition-colors duration-200">
                            ⭐
                        </button>
                    </div>

                    {/* Generated Image Display Area */}
                    <div className="flex-1">
                        <div className="w-full h-96 border-2 border-dashed border-gray-600 rounded-lg bg-gray-700 flex flex-col items-center justify-center">
                            <div className="text-gray-500 text-center">
                                <div className="text-6xl mb-4">🖼️</div>
                                <p className="text-lg mb-2">Generated images will appear here</p>
                                <p className="text-sm text-gray-400">Upload source image and target image to get started</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FaceSwap;