import React, { useState, useEffect, useRef } from 'react';
import { Upload, Download, Copy, RefreshCw, X, Star, FolderOpen, Dice6 } from 'lucide-react';
import Slider from '../components/Slider';

const SwapFace = ({ prompt, negativePrompt, isGenerating }) => {
    const [sourceFace, setSourceFace] = useState(null);
    const [targetFace, setTargetFace] = useState(null);
    const [sourceType, setSourceType] = useState(null); // 'image' | 'video'
    const [targetType, setTargetType] = useState(null); // 'image' | 'video'
    const [sourceVideoData, setSourceVideoData] = useState(null); // base64 for API (fallback)
    const [targetVideoData, setTargetVideoData] = useState(null); // base64 for API (fallback)
    const [sourceImageFile, setSourceImageFile] = useState(null); // original File for API (preferred)
    const [targetVideoFile, setTargetVideoFile] = useState(null); // original File for API (preferred)
    const [outputType, setOutputType] = useState('image'); // 'image' | 'video'
    const [faceSimilarity, setFaceSimilarity] = useState(0.8);
    const [useMask, setUseMask] = useState(false);
    const [noLogo, setNoLogo] = useState(false);
    const [cropSize, setCropSize] = useState(512);
    const sourceImageRef = useRef(null);
    const targetImageRef = useRef(null);
    const sourceVideoRef = useRef(null);
    const targetVideoRef = useRef(null);
    const sourceObjectUrlRef = useRef(null);
    const targetObjectUrlRef = useRef(null);

    const handleSourceFaceUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Cleanup previous object URL if any
        if (sourceObjectUrlRef.current) {
            URL.revokeObjectURL(sourceObjectUrlRef.current);
            sourceObjectUrlRef.current = null;
        }

        if (file.type && file.type.startsWith('video/')) {
            const objectUrl = URL.createObjectURL(file);
            sourceObjectUrlRef.current = objectUrl;
            setSourceFace(objectUrl);
            setSourceType('video');
            // Also read base64 for API payload
            const readerForApi = new FileReader();
            readerForApi.onload = (e2) => {
                setSourceVideoData(e2.target?.result || null);
            };
            readerForApi.readAsDataURL(file);
        } else {
            const reader = new FileReader();
            reader.onload = (e) => {
                setSourceFace(e.target.result);
                setSourceType('image');
                setSourceVideoData(null);
                setSourceImageFile(file);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleTargetFaceUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Cleanup previous object URL if any
        if (targetObjectUrlRef.current) {
            URL.revokeObjectURL(targetObjectUrlRef.current);
            targetObjectUrlRef.current = null;
        }

        if (file.type && file.type.startsWith('video/')) {
            const objectUrl = URL.createObjectURL(file);
            targetObjectUrlRef.current = objectUrl;
            setTargetFace(objectUrl);
            setTargetType('video');
            // Also read base64 for API payload
            const readerForApi = new FileReader();
            readerForApi.onload = (e2) => {
                setTargetVideoData(e2.target?.result || null);
            };
            readerForApi.readAsDataURL(file);
            setTargetVideoFile(file);
        } else {
            const reader = new FileReader();
            reader.onload = (e) => {
                setTargetFace(e.target.result);
                setTargetType('image');
                setTargetVideoData(null);
            };
            reader.readAsDataURL(file);
        }
    };

    // Save data to window object whenever it changes
    useEffect(() => {
        window.swapFaceData = {
            // Only pass image data for existing consumers; provide video separately
            sourceFace: sourceType === 'image' ? sourceFace : null,
            targetFace: targetType === 'image' ? targetFace : null,
            // Preview URLs for UI when video selected
            sourceVideo: sourceType === 'video' ? sourceFace : null,
            targetVideo: targetType === 'video' ? targetFace : null,
            // Base64 data for API when video selected
            sourceVideoData: sourceType === 'video' ? sourceVideoData : null,
            targetVideoData: targetType === 'video' ? targetVideoData : null,
            // Original File objects for API (preferred)
            sourceImageFile: sourceType === 'image' ? sourceImageFile : null,
            targetVideoFile: targetType === 'video' ? targetVideoFile : null,
            sourceType,
            targetType,
            outputType,
            faceSimilarity,
            useMask,
            noLogo,
            cropSize,
            prompt,
            negativePrompt
        };
    }, [sourceFace, targetFace, sourceType, targetType, sourceVideoData, targetVideoData, outputType, faceSimilarity, useMask, noLogo, cropSize, prompt, negativePrompt]);

    // Cleanup object URLs on unmount
    useEffect(() => {
        return () => {
            if (sourceObjectUrlRef.current) URL.revokeObjectURL(sourceObjectUrlRef.current);
            if (targetObjectUrlRef.current) URL.revokeObjectURL(targetObjectUrlRef.current);
        };
    }, []);

    return (
        <div className="space-y-4">
            {/* Output Type - card style selector */}
            <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                <label className="block text-sm text-gray-300 mb-3">Output Type</label>
                <div className="grid grid-cols-2 gap-3">
                    <label className="cursor-pointer">
                        <input
                            type="radio"
                            name="outputType"
                            value="image"
                            checked={outputType === 'image'}
                            onChange={() => setOutputType('image')}
                            className="sr-only"
                        />
                        <div className={`${outputType === 'image' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700'} border rounded-lg p-3 flex items-center justify-center gap-2 transition-colors`}>
                            <span className="text-lg">🖼️</span>
                            <span className="text-sm font-medium">Image</span>
                        </div>
                    </label>
                    <label className="cursor-pointer">
                        <input
                            type="radio"
                            name="outputType"
                            value="video"
                            checked={outputType === 'video'}
                            onChange={() => setOutputType('video')}
                            className="sr-only"
                        />
                        <div className={`${outputType === 'video' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700'} border rounded-lg p-3 flex items-center justify-center gap-2 transition-colors`}>
                            <span className="text-lg">📹</span>
                            <span className="text-sm font-medium">Video</span>
                        </div>
                    </label>
                </div>
            </div>
            <div className="mb-6">
                    <div className="grid grid-cols-2 gap-3">
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-sm text-gray-300">Source</label>
                            <span className="text-xs text-gray-500">Face to copy</span>
                        </div>
                        <div className="relative">
                            <div
                                onClick={() => sourceImageRef.current?.click()}
                                className="w-full h-40 border-2 bg-gray-700 border-dashed border-gray-600 rounded-lg px-3 py-2 text-sm cursor-pointer flex flex-col items-center justify-center hover:bg-gray-650 transition-colors"
                            >
                                {sourceFace ? (
                                    sourceType === 'video' ? (
                                        <video src={sourceFace} className="h-32 w-auto rounded" controls />
                                    ) : (
                                        <img src={sourceFace} alt="Source" className="h-32 w-auto rounded" />
                                    )
                                ) : (
                                    <>
                                        <div className="w-12 h-12 bg-gray-600 rounded-lg flex items-center justify-center mb-3">
                                            <Upload className="w-6 h-6 text-gray-400" />
                                        </div>
                                        <span className="text-gray-400 text-center">Click to upload source</span>
                                    </>
                                )}
                            </div>
                            <div className="absolute bottom-2 right-2 flex gap-2">
                                <button
                                    onClick={() => sourceImageRef.current?.click()}
                                    className="px-2 py-1 text-xs text-gray-200 hover:text-white bg-gray-800 rounded border border-gray-700"
                                >
                                    Image
                                </button>
                                <button
                                    onClick={() => sourceVideoRef.current?.click()}
                                    className="px-2 py-1 text-xs text-gray-200 hover:text-white bg-gray-800 rounded border border-gray-700"
                                >
                                    Video
                                </button>
                            </div>
                            <input
                                type="file"
                                ref={sourceImageRef}
                                onChange={handleSourceFaceUpload}
                                accept="image/*"
                                className="hidden"
                            />
                            <input
                                type="file"
                                ref={sourceVideoRef}
                                onChange={handleSourceFaceUpload}
                                accept="video/*"
                                className="hidden"
                            />
                        </div>
                    </div>

                    {/* Target Image */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-sm text-gray-300">Target</label>
                            <span className="text-xs text-gray-500">Face to replace</span>
                        </div>
                        <div className="relative">
                            <div
                                onClick={() => targetImageRef.current?.click()}
                                className="w-full h-40 border-2 bg-gray-700 border-dashed border-gray-600 rounded-lg px-3 py-2 text-sm cursor-pointer flex flex-col items-center justify-center hover:bg-gray-650 transition-colors"
                            >
                                {targetFace ? (
                                    targetType === 'video' ? (
                                        <video src={targetFace} className="h-32 w-auto rounded" controls />
                                    ) : (
                                        <img src={targetFace} alt="Target" className="h-32 w-auto rounded" />
                                    )
                                ) : (
                                    <>
                                        <div className="w-12 h-12 bg-gray-600 rounded-lg flex items-center justify-center mb-3">
                                            <Upload className="w-6 h-6 text-gray-400" />
                                        </div>
                                        <span className="text-gray-400 text-center">Click to upload target</span>
                                    </>
                                )}
                            </div>
                            <div className="absolute bottom-2 right-2 flex gap-2">
                                <button
                                    onClick={() => targetImageRef.current?.click()}
                                    className="px-2 py-1 text-xs text-gray-200 hover:text-white bg-gray-800 rounded border border-gray-700"
                                >
                                    Image
                                </button>
                                <button
                                    onClick={() => targetVideoRef.current?.click()}
                                    className="px-2 py-1 text-xs text-gray-200 hover:text-white bg-gray-800 rounded border border-gray-700"
                                >
                                    Video
                                </button>
                            </div>
                            <input
                                type="file"
                                ref={targetImageRef}
                                onChange={handleTargetFaceUpload}
                                accept="image/*"
                                className="hidden"
                            />
                            <input
                                type="file"
                                ref={targetVideoRef}
                                onChange={handleTargetFaceUpload}
                                accept="video/*"
                                className="hidden"
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div className="space-y-4">
                {/* Use Mask */}
                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                    <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-sm text-gray-300">Use Mask</span>
                        <input
                            type="checkbox"
                            checked={useMask}
                            onChange={(e) => setUseMask(e.target.checked)}
                            className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                        />
                    </label>
                </div>

                {/* No Logo */}
                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                    <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-sm text-gray-300">No Logo</span>
                        <input
                            type="checkbox"
                            checked={noLogo}
                            onChange={(e) => setNoLogo(e.target.checked)}
                            className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                        />
                    </label>
                </div>

                {/* Crop Size */}
                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                    <label className="block text-sm text-gray-300 mb-2">Crop Size</label>
                    <input
                        type="number"
                        value={cropSize}
                        onChange={(e) => setCropSize(parseInt(e.target.value) || 512)}
                        min="128"
                        max="1024"
                        step="64"
                        className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Face Swap Settings */}
            <Slider
                label="Face similarity"
                value={faceSimilarity}
                onChange={setFaceSimilarity}
                min={0.1}
                max={1.0}
                step={0.1}
            />
        </div>
    );
};

export default SwapFace;
