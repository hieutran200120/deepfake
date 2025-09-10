import React, { useState, useRef, useEffect } from 'react';
import { Upload, RefreshCw, X, FolderOpen, Play, Pause, AlertTriangle, CheckCircle, Download } from 'lucide-react';
import aiDetectorApiService from '../server/aiDetectorApi.js';
import deepfakeDetectorApiService from '../server/deepfakeDetectorApi.js';
import genConViTApi from '../server/genconvitApi.js';
import XceptionApi from '../server/XceptionApi.js';

const Detect = ({ initialImageUrl = '' }) => {
    // Tabs: 'image' | 'video'
    const [activeTab, setActiveTab] = useState('image');

    // Common states (current tab view)
    const [uploadedFile, setUploadedFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const [fileType, setFileType] = useState(null); // 'image' or 'video'
    const [isLoadingUrl, setIsLoadingUrl] = useState(false);

    // Per-tab persistent states
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageResult, setImageResult] = useState(null);
    const [imageUrl, setImageUrl] = useState('');
    const [videoFile, setVideoFile] = useState(null);
    const [videoPreview, setVideoPreview] = useState(null);
    const [videoResult, setVideoResult] = useState(null);
    const [videoUrl, setVideoUrl] = useState('');

    // Model selection for image tab
    const [imageModel, setImageModel] = useState('CVT-13'); // 'CVT-13' or 'Xception'
    // Model selection for video tab
    const [videoModel, setVideoModel] = useState('Resnet'); // 'Resnet' or 'Cvit'
    
    // Endpoints per tab
    const [imageEndpoint] = useState('http://localhost:8000');
    // You can enter either base URL or full predict URL; we will handle both
    const [videoEndpoint] = useState('http://localhost:8080/predict/video');

    const [error, setError] = useState(null);
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const [detectionResult, setDetectionResult] = useState(null);
    const [isDetectorConnected, setIsDetectorConnected] = useState(false); // for current tab
    const [apiLoading, setApiLoading] = useState(false);
    const [apiProgress, setApiProgress] = useState(0);

    // Legacy states for backward compatibility
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [isRunning, setIsRunning] = useState(false);
    const [result, setResult] = useState(null);
    const [selectedModel, setSelectedModel] = useState('yolo');

    // Refs
    const videoRef = useRef(null);

    // Reset detector connection when image model changes
    useEffect(() => {
        if (activeTab === 'image') {
            setIsDetectorConnected(false);
            setError(null);
        }
    }, [imageModel, activeTab]);

    // File Upload Functions
    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (file) {
            const fileType = file.type.startsWith('image/') ? 'image' : 'video';

            // Restrict by active tab
            if (activeTab === 'image' && fileType !== 'image') {
                setError('Vui lòng tải lên ảnh cho tab Ảnh.');
                return;
            }
            if (activeTab === 'video' && fileType !== 'video') {
                setError('Vui lòng tải lên video cho tab Video.');
                return;
            }

            setFileType(fileType);
            setError(null);
            setDetectionResult(null);

            if (fileType === 'image') {
                const imageUrl = URL.createObjectURL(file);
                setFilePreview(imageUrl);
                setImageFile(file);
                setImagePreview(imageUrl);
                setImageResult(null);
                // Legacy compatibility
                setSelectedImage(file);
                setPreviewUrl(imageUrl);
            } else {
                const videoUrl = URL.createObjectURL(file);
                setUploadedFile(file);
                setFilePreview(videoUrl);
                setVideoFile(file);
                setVideoPreview(videoUrl);
                setVideoResult(null);
            }
        }
    };

    // Legacy file change handler for backward compatibility
    const handleFileChange = (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        setSelectedImage(file);
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
    };

    const handleRunDetect = async () => {
        if (!selectedImage) return;
        setIsRunning(true);
        try {
            // Placeholder: simulate detection API call
            await new Promise((resolve) => setTimeout(resolve, 1200));
            setResult({
                status: 'success',
                message: 'Detection completed',
                details: [
                    { label: 'Object A', confidence: 0.92 },
                    { label: 'Object B', confidence: 0.81 },
                ],
            });
        } catch (error) {
            setResult({ status: 'error', message: 'Detection failed' });
        } finally {
            setIsRunning(false);
        }
    };

    // Load image from URL
    const loadImageFromUrl = async () => {
        if (!imageUrl.trim()) {
            setError('Vui lòng nhập URL ảnh');
            return;
        }

        if (activeTab !== 'image') {
            setError('Chỉ có thể tải ảnh từ URL trong tab Ảnh');
            return;
        }

        try {
            setIsLoadingUrl(true);
            setError(null);

            // Validate URL
            const url = new URL(imageUrl);
            if (!url.protocol.startsWith('http')) {
                throw new Error('URL phải bắt đầu bằng http:// hoặc https://');
            }

            // Fetch image
            const response = await fetch(imageUrl, {
                mode: 'cors',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });

            if (!response.ok) {
                throw new Error(`Không thể tải ảnh: ${response.status} ${response.statusText}`);
            }

            const blob = await response.blob();
            
            // Validate that it's an image
            if (!blob.type.startsWith('image/')) {
                throw new Error('URL không phải là ảnh hợp lệ');
            }

            // Create file object
            const file = new File([blob], 'image-from-url.jpg', { type: blob.type });
            
            // Set states
            setFileType('image');
            setUploadedFile(file);
            setImageFile(file);
            
            const previewUrl = URL.createObjectURL(file);
            setFilePreview(previewUrl);
            setImagePreview(previewUrl);
            setImageResult(null);
            setDetectionResult(null);

            // Legacy compatibility
            setSelectedImage(file);
            setPreviewUrl(previewUrl);

        } catch (error) {
            console.error('Error loading image from URL:', error);
            setError(`Lỗi tải ảnh từ URL: ${error.message}`);
        } finally {
            setIsLoadingUrl(false);
        }
    };

    // Load video from URL
    const loadVideoFromUrl = async () => {
        if (!videoUrl.trim()) {
            setError('Vui lòng nhập URL video');
            return;
        }

        if (activeTab !== 'video') {
            setError('Chỉ có thể tải video từ URL trong tab Video');
            return;
        }

        try {
            setIsLoadingUrl(true);
            setError(null);

            const url = new URL(videoUrl);
            if (!url.protocol.startsWith('http')) {
                throw new Error('URL phải bắt đầu bằng http:// hoặc https://');
            }

            const response = await fetch(videoUrl, {
                mode: 'cors',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });

            if (!response.ok) {
                throw new Error(`Không thể tải video: ${response.status} ${response.statusText}`);
            }

            const blob = await response.blob();

            if (!blob.type.startsWith('video/')) {
                throw new Error('URL không phải là video hợp lệ');
            }

            const ext = blob.type.split('/')[1] || 'mp4';
            const file = new File([blob], `video-from-url.${ext}`, { type: blob.type });

            setFileType('video');
            setUploadedFile(file);
            setVideoFile(file);

            const previewUrl = URL.createObjectURL(file);
            setFilePreview(previewUrl);
            setVideoPreview(previewUrl);
            setVideoResult(null);
            setDetectionResult(null);
        } catch (error) {
            console.error('Error loading video from URL:', error);
            setError(`Lỗi tải video từ URL: ${error.message}`);
        } finally {
            setIsLoadingUrl(false);
        }
    };

    const toggleVideoPlayback = () => {
        if (videoRef.current) {
            if (isVideoPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsVideoPlaying(!isVideoPlaying);
        }
    };

    // Check detector connection (per tab)
    const checkDetectorConnection = async () => {
        if (activeTab === 'image') {
            // For image tab, check connection based on selected model
            try {
                let connected = false;
                let lastStatusText = '';
                
                if (imageModel === 'CVT-13') {
                    // Check CVT-13 API connection
                    const raw = imageEndpoint.replace(/\/$/, '');
                    const base = raw.replace(/\/predict\/?$/, '');
                    const tryPaths = ['/health', '/'];
                    
                    for (const p of tryPaths) {
                        try {
                            const response = await fetch(`${base}${p}`, { method: 'GET' });
                            lastStatusText = `${response.status} ${response.statusText}`;
                            if (response.ok) {
                                try {
                                    const data = await response.json();
                                    const healthy = data && (data.status === 'healthy' || data.ok === true || Object.keys(data).length >= 0);
                                    connected = healthy || true;
                                } catch (_) {
                                    connected = true;
                                }
                                break;
                            }
                        } catch (e) {
                            lastStatusText = e.message;
                        }
                    }
                    
                    if (!connected) {
                        try {
                            await fetch(base, { method: 'GET', mode: 'no-cors' });
                            connected = true;
                        } catch (e) {
                            lastStatusText = e.message;
                        }
                    }
                } else if (imageModel === 'Xception') {
                    // Check Xception API connection
                    try {
                        const xceptionApi = new XceptionApi();
                        const health = await xceptionApi.checkHealth();
                        connected = health.status === 'healthy' && health.model_loaded;
                        lastStatusText = connected ? 'Connected' : 'Model not loaded';
                    } catch (e) {
                        lastStatusText = e.message;
                        connected = false;
                    }
                }
                
                setIsDetectorConnected(connected);
                setError(connected ? null : `Kết nối thất bại: ${lastStatusText}`);
            } catch (err) {
                setIsDetectorConnected(false);
                setError(`Không thể kết nối: ${err.message}`);
            }
        } else {
            // For video tab, check based on selected model
            if (videoModel === 'Resnet') {
                const raw = videoEndpoint.replace(/\/$/, '');
                const base = raw.replace(/\/predict\/video\/?$/, '');
                const tryPaths = ['/health', '/'];
                try {
                    let connected = false;
                    let lastStatusText = '';
                    for (const p of tryPaths) {
                        try {
                            const response = await fetch(`${base}${p}`, { method: 'GET' });
                            lastStatusText = `${response.status} ${response.statusText}`;
                            if (response.ok) {
                                try {
                                    const data = await response.json();
                                    const healthy = data && (data.status === 'healthy' || data.ok === true || Object.keys(data).length >= 0);
                                    connected = healthy || true;
                                } catch (_) {
                                    connected = true;
                                }
                                break;
                            }
                        } catch (e) {
                            lastStatusText = e.message;
                        }
                    }
                    if (!connected) {
                        try {
                            await fetch(base, { method: 'GET', mode: 'no-cors' });
                            connected = true;
                        } catch (e) {
                            lastStatusText = e.message;
                        }
                    }
                    setIsDetectorConnected(connected);
                    setError(connected ? null : `Kết nối thất bại: ${lastStatusText}`);
                } catch (err) {
                    setIsDetectorConnected(false);
                    setError(`Không thể kết nối: ${err.message}. Vui lòng kiểm tra CORS và endpoint (${videoEndpoint}).`);
                }
            } else if (videoModel === 'Cvit') {
                // Probe GenConViT backend (base URL with /health or /model)
                try {
                    const looksLikeBase = !/\/predict\/video\/?$/.test(videoEndpoint);
                    const base = looksLikeBase && videoEndpoint ? videoEndpoint.replace(/\/$/, '') : genConViTApi.getBaseURL();
                    const tryPaths = ['/health', '/model', '/'];
                    let connected = false;
                    let lastStatusText = '';
                    for (const p of tryPaths) {
                        try {
                            const response = await fetch(`${base}${p}`, { method: 'GET' });
                            lastStatusText = `${response.status} ${response.statusText}`;
                            if (response.ok) {
                                try {
                                    const data = await response.json();
                                    const healthy = data && (data.status === 'healthy' || data.available === true || data.message);
                                    connected = healthy || true;
                                } catch (_) {
                                    connected = true;
                                }
                                break;
                            }
                        } catch (e) {
                            lastStatusText = e.message;
                        }
                    }
                    if (!connected) {
                        try {
                            await fetch(base, { method: 'GET', mode: 'no-cors' });
                            connected = true;
                        } catch (e) {
                            lastStatusText = e.message;
                        }
                    }
                    setIsDetectorConnected(connected);
                    setError(connected ? null : `Kết nối thất bại (GenConViT): ${lastStatusText}`);
                } catch (err) {
                    setIsDetectorConnected(false);
                    setError(`Không thể kết nối GenConViT: ${err.message}`);
                }
            }
        }
    };

    // Analyze image for AI detection
    const analyzeImage = async () => {
        if (!uploadedFile || (fileType !== 'image') || activeTab !== 'image') {
            return;
        }

        try {
            setApiLoading(true);
            setApiProgress(0);
            setError(null);

            let result;

            if (imageModel === 'CVT-13') {
                // Use CVT-13 API
                aiDetectorApiService.validateImageFile(uploadedFile);
                aiDetectorApiService.setBaseURL(imageEndpoint);

                setApiProgress(30);
                await new Promise(resolve => setTimeout(resolve, 500));

                setApiProgress(60);
                result = await aiDetectorApiService.predictImage(uploadedFile);

                setApiProgress(90);
                await new Promise(resolve => setTimeout(resolve, 300));
            } else if (imageModel === 'Xception') {
                // Use Xception API
                const xceptionApi = new XceptionApi();
                
                setApiProgress(30);
                await new Promise(resolve => setTimeout(resolve, 500));

                setApiProgress(60);
                const xceptionResponse = await xceptionApi.predictImage(uploadedFile);
                console.log('Xception API response:', xceptionResponse);
                
                // Extract the actual result from the response
                if (xceptionResponse && xceptionResponse.success) {
                    result = xceptionResponse.result;
                } else {
                    throw new Error(xceptionResponse?.error || 'Xception API returned unsuccessful response');
                }
                
                setApiProgress(90);
                await new Promise(resolve => setTimeout(resolve, 300));
            }

            setApiProgress(100);
            
            if (result) {
                console.log('Raw API result:', result);
                console.log('Selected model:', imageModel);
                
                let normalized;
                
                if (imageModel === 'CVT-13') {
                    // Normalize CVT-13 result
                    normalized = {
                        prediction: result.prediction || result.result || (result.is_ai ? 'fake' : 'real'),
                        confidence: result.confidence || result.scores || { real: result.real_confidence || 0, fake: result.fake_confidence || 0 }
                    };
                    // If confidence is a single number, split into real/fake
                    if (typeof normalized.confidence === 'number') {
                        normalized.confidence = { real: 1 - normalized.confidence, fake: normalized.confidence };
                    }
                } else if (imageModel === 'Xception') {
                    // Normalize Xception result
                    console.log('Normalizing Xception result:', result);
                    normalized = {
                        prediction: result.prediction === 'FAKE' ? 'fake' : 'real',
                        confidence: {
                            real: result.real_probability || 0,
                            fake: result.fake_probability || 0
                        }
                    };
                    console.log('Normalized Xception result:', normalized);
                }
                
                setDetectionResult(normalized);
                setImageResult(normalized);
                // Legacy compatibility
                setResult({
                    status: 'success',
                    message: 'Detection completed',
                    details: [
                        { label: 'Real Confidence', confidence: normalized.confidence.real },
                        { label: 'AI Confidence', confidence: normalized.confidence.fake },
                    ],
                });
            } else {
                console.error('No result received from API');
            }
        } catch (err) {
            console.error('Analysis error:', err);
            setError(`Analysis failed: ${err.message}`);
        } finally {
            setApiLoading(false);
            setApiProgress(0);
        }
    };

    // Analyze video for deepfake detection
    const analyzeVideo = async () => {
        if (!uploadedFile || (fileType !== 'video') || activeTab !== 'video') {
            return;
        }

        try {
            setApiLoading(true);
            setApiProgress(0);
            setError(null);

            // Validate file
            deepfakeDetectorApiService.validateVideoFile(uploadedFile);

            // Determine if user provided full predict URL or just base
            const isFullPredictUrl = /\/predict\/video\/?$/.test(videoEndpoint);
            if (!isFullPredictUrl) {
                // Treat as base URL for compatibility with previous behavior
                deepfakeDetectorApiService.setBaseURL(videoEndpoint);
            }

            // Simulate progress
            setApiProgress(25);
            await new Promise(resolve => setTimeout(resolve, 500));

            let result;
            if (videoModel === 'Resnet') {
                setApiProgress(60);
                result = isFullPredictUrl
                    ? await deepfakeDetectorApiService.predictVideoToUrl(videoEndpoint, uploadedFile)
                    : await deepfakeDetectorApiService.predictVideo(uploadedFile);
            } else {
                // CViT -> use GenConViT analyze endpoint
                setApiProgress(60);
                // Optionally allow overriding base URL using videoEndpoint if it looks like a base URL
                const looksLikeBase = !/\/predict\/video\/?$/.test(videoEndpoint);
                if (looksLikeBase && videoEndpoint) {
                    genConViTApi.setBaseURL(videoEndpoint.replace(/\/$/, ''));
                }
                result = await genConViTApi.analyzeVideo(uploadedFile);
            }

            setApiProgress(90);
            await new Promise(resolve => setTimeout(resolve, 300));

            setApiProgress(100);

            if (result) {
                // Normalize for both backends
                let normalized;
                if (videoModel === 'Resnet') {
                    const predictionRaw = (result.prediction || '').toString().toLowerCase();
                    const prediction = predictionRaw === 'deepfake' || predictionRaw === 'fake' ? 'fake' : 'real';
                    let fakeProb = result.deepfake_probability ?? result.fake_confidence ?? null;
                    let realProb = result.real_probability ?? result.real_confidence ?? null;
                    if (fakeProb == null && realProb == null && typeof result.confidence === 'number') {
                        const conf = result.confidence;
                        if (prediction === 'fake') {
                            fakeProb = conf; realProb = 100 - conf;
                        } else {
                            realProb = conf; fakeProb = 100 - conf;
                        }
                    }
                    const toUnit = (v) => { if (typeof v !== 'number') return 0; return v > 1 ? v / 100 : v; };
                    normalized = {
                        prediction,
                        confidence: { real: toUnit(realProb ?? 0), fake: toUnit(fakeProb ?? 0) }
                    };
                } else {
                    // GenConViT returns: { success, score, label, ... }
                    const label = (result.label || '').toString().toUpperCase();
                    let score = typeof result.score === 'number' ? result.score : 0;
                    // Clamp score to [0,1]
                    if (score < 0) score = 0; if (score > 1) score = 1;
                    // Start with a neutral mapping (score vs 1-score)
                    let realProb = 1 - score;
                    let fakeProb = score;
                    // Ensure the higher probability matches the provided label
                    if (label === 'REAL' && realProb < fakeProb) {
                        // Swap to make REAL higher
                        realProb = fakeProb;
                        fakeProb = 1 - realProb;
                    } else if (label === 'FAKE' && fakeProb < realProb) {
                        // Swap to make FAKE higher
                        fakeProb = realProb;
                        realProb = 1 - fakeProb;
                    }
                    const prediction = label === 'FAKE' ? 'fake' : label === 'REAL' ? 'real' : (fakeProb >= realProb ? 'fake' : 'real');
                    normalized = {
                        prediction,
                        confidence: { real: realProb, fake: fakeProb }
                    };
                }
                setDetectionResult(normalized);
                setVideoResult(normalized);
            }
        } catch (err) {
            setError(`Analysis failed: ${err.message}`);
        } finally {
            setApiLoading(false);
            setApiProgress(0);
        }
    };

    // Get confidence color
    const getConfidenceColor = (confidence) => {
        if (confidence >= 0.8) return 'text-green-400';
        if (confidence >= 0.6) return 'text-yellow-400';
        return 'text-red-400';
    };

    // Get prediction icon
    const getPredictionIcon = (prediction) => {
        if (prediction === 'real') {
            return <CheckCircle className="w-4 h-4 text-green-400" />;
        } else {
            return <AlertTriangle className="w-4 h-4 text-red-400" />;
        }
    };

    const clearAll = () => {
        if (activeTab === 'image') {
            setUploadedFile(null);
            setFilePreview(null);
            setFileType(null);
            setImageFile(null);
            setImagePreview(null);
            setImageResult(null);
            setImageUrl('');
            // Legacy compatibility
            setSelectedImage(null);
            setPreviewUrl('');
        } else {
            setUploadedFile(null);
            setFilePreview(null);
            setFileType(null);
            setVideoFile(null);
            setVideoPreview(null);
            setVideoResult(null);
            setIsVideoPlaying(false);
        }
        setError(null);
        setDetectionResult(null);
        setResult(null);
    };

    const switchTab = (tab) => {
        setActiveTab(tab);
        setIsDetectorConnected(false);
        setError(null);
        // hydrate current tab's view from per-tab persistent state
        if (tab === 'image') {
            setUploadedFile(imageFile);
            setFilePreview(imagePreview);
            setFileType(imageFile ? 'image' : null);
            setDetectionResult(imageResult);
            // Note: imageUrl is already persistent per tab
        } else {
            setUploadedFile(videoFile);
            setFilePreview(videoPreview);
            setFileType(videoFile ? 'video' : null);
            setDetectionResult(videoResult);
        }
    };

    const fileInputRef = useRef(null);

    // Legacy models for backward compatibility
    const models = [
        { id: 'yolo', name: 'YOLO v8', description: 'Object Detection' },
        { id: 'face', name: 'Face Detection', description: 'Face Recognition' },
        { id: 'text', name: 'Text Detection', description: 'OCR & Text Recognition' },
        { id: 'pose', name: 'Pose Detection', description: 'Human Pose Estimation' }
    ];

    const isVideoUrl = (url) => {
        if (!url || typeof url !== 'string') return false;
        if (url.startsWith('data:video/')) return true;
        if (/\.(mp4|webm|avi|mov|wmv|flv|mkv)$/i.test(url)) return true;
        return false;
    };

    // If initialImageUrl changes (e.g., user selected from another tab), reflect it in preview
    React.useEffect(() => {
        if (initialImageUrl) {
            setPreviewUrl(initialImageUrl);
            setSelectedImage(null);
            // Also update new state
            setFilePreview(initialImageUrl);
            setImagePreview(initialImageUrl);
            setFileType('image');
        }
    }, [initialImageUrl]);

    return (
        <div className="min-h-screen bg-gray-800 text-white">
            <div className="flex h-[calc(100vh-120px)]">
                {/* Left panel - Controls */}
                <div className="w-1/2 border-r border-gray-700 p-4 overflow-y-auto">
                    {/* Tabs */}
                    <div className="mb-4 flex space-x-2">
                        <button
                            onClick={() => switchTab('image')}
                            className={`px-4 py-2 rounded ${activeTab === 'image' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
                        >
                            Ảnh
                        </button>
                        <button
                            onClick={() => switchTab('video')}
                            className={`px-4 py-2 rounded ${activeTab === 'video' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
                        >
                            Video
                        </button>
                    </div>
                    
                    {/* AI Detector Configuration */}
                    <div className="mb-4">  
                        <label className="block text-sm text-gray-300 mb-2">
                            {activeTab === 'image' ? 'Chọn mô hình dành cho ảnh' : 'Chọn mô hình dành cho video'}
                        </label>
                        
                        {activeTab === 'image' ? (
                            // Image tab: Model selection dropdown
                            <div className="flex space-x-2">
                                <select
                                    value={imageModel}
                                    onChange={(e) => setImageModel(e.target.value)}
                                    className="flex-1 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                >
                                    <option value="CVT-13">CVT-13</option>
                                    <option value="Xception">Xception</option>
                                </select>
                                <button
                                    onClick={checkDetectorConnection}
                                    className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded text-sm"
                                >
                                    Test
                                </button>
                            </div>
                        ) : (
                            // Video tab: Model selection dropdown
                            <div className="flex space-x-2">
                                <select
                                    value={videoModel}
                                    onChange={(e) => setVideoModel(e.target.value)}
                                    className="flex-1 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                >
                                    <option value="Resnet">Resnet</option>
                                    <option value="Cvit">Cvit</option>
                                </select>
                                <button
                                    onClick={checkDetectorConnection}
                                    className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded text-sm"
                                >
                                    Test
                                </button>
                            </div>
                        )}
                        
                        <div className="flex items-center mt-2">
                            <div className={`w-2 h-2 rounded-full mr-2 ${isDetectorConnected ? 'bg-green-400' : 'bg-red-400'}`}></div>
                            <span className="text-xs text-gray-400">
                                {isDetectorConnected ? 'Mô hình kết nối thành công' : 'Mô hình chưa kết nối'}
                            </span>
                        </div>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="mb-4 p-3 bg-red-900 border border-red-600 rounded text-red-200 text-sm">
                            <div className="flex justify-between items-center">
                                <span>{error}</span>
                                <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* File Upload */}
                    <div className="mb-6">
                        {/* URL Input for Image/Video Tabs */}
                        {activeTab === 'image' && (
                            <div className="mb-4">
                                <label className="block text-sm text-gray-300 mb-2">Nhập URL ảnh</label>
                                <div className="flex space-x-2">
                                    <input
                                        type="url"
                                        value={imageUrl}
                                        onChange={(e) => setImageUrl(e.target.value)}
                                        placeholder="https://example.com/image.jpg"
                                        className="flex-1 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                loadImageFromUrl();
                                            }
                                        }}
                                    />
                                    <button
                                        onClick={loadImageFromUrl}
                                        disabled={isLoadingUrl || !imageUrl.trim()}
                                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-2 rounded text-sm flex items-center space-x-1"
                                    >
                                        {isLoadingUrl ? (
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Download className="w-4 h-4" />
                                        )}
                                        <span>Tải</span>
                                    </button>
                                </div>
                            </div>
                        )}
                        {activeTab === 'video' && (
                            <div className="mb-4">
                                <label className="block text-sm text-gray-300 mb-2">Nhập URL video</label>
                                <div className="flex space-x-2">
                                    <input
                                        type="url"
                                        value={videoUrl}
                                        onChange={(e) => setVideoUrl(e.target.value)}
                                        placeholder="https://example.com/video.mp4"
                                        className="flex-1 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                loadVideoFromUrl();
                                            }
                                        }}
                                    />
                                    <button
                                        onClick={loadVideoFromUrl}
                                        disabled={isLoadingUrl || !videoUrl.trim()}
                                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-2 rounded text-sm flex items-center space-x-1"
                                    >
                                        {isLoadingUrl ? (
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Download className="w-4 h-4" />
                                        )}
                                        <span>Tải</span>
                                    </button>
                                </div>
                            </div>
                        )}
                        
                        {/* File Upload Area */}
                        <div className="mb-2">
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm text-gray-300">{activeTab === 'image' ? 'Tải ảnh từ thiết bị' : 'Tải video từ thiết bị'}</label>
                                <span className="text-xs text-gray-500">{activeTab === 'image' ? 'Chỉ ảnh' : 'Chỉ video'}</span>
                            </div>
                        </div>
                        
                        <div className="relative">
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full h-48 border-2 bg-gray-700 border-dashed border-gray-600 rounded-lg px-3 py-2 text-sm cursor-pointer flex flex-col items-center justify-center hover:bg-gray-650 transition-colors"
                            >
                                {filePreview ? (
                                    <div className="w-full h-full flex items-center justify-center relative">
                                        {fileType === 'image' ? (
                                            <img src={filePreview} alt="Uploaded" className="max-h-40 w-auto rounded" />
                                        ) : (
                                            <div className="relative">
                                                <video
                                                    ref={videoRef}
                                                    src={filePreview}
                                                    className="max-h-40 w-auto rounded"
                                                    onPlay={() => setIsVideoPlaying(true)}
                                                    onPause={() => setIsVideoPlaying(false)}
                                                />
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleVideoPlayback();
                                                    }}
                                                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full p-2"
                                                >
                                                    {isVideoPlaying ? (
                                                        <Pause className="w-6 h-6 text-white" />
                                                    ) : (
                                                        <Play className="w-6 h-6 text-white" />
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                        <div className="absolute top-2 right-2 bg-gray-800 bg-opacity-75 rounded px-2 py-1">
                                            <span className="text-xs text-gray-300 uppercase">{fileType}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 bg-gray-600 rounded-lg flex items-center justify-center mb-3">
                                            <Upload className="w-8 h-8 text-gray-400" />
                                        </div>
                                        <span className="text-gray-400 text-center mb-2">
                                            {activeTab === 'image' ? 'Chọn để tải lên ảnh của bạn' : 'Chọn để tải lên video của bạn'}
                                        </span>
                                        <span className="text-xs text-gray-500 text-center">
                                            {activeTab === 'image' ? 'Hỗ trợ: JPG, PNG, WEBP' : 'Hỗ trợ: MP4, AVI, MOV, MKV, WEBM'}
                                        </span>
                                    </>
                                )}
                            </div>
                            <div className="absolute bottom-2 right-2">
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-1.5 text-gray-400 hover:text-white bg-gray-800 rounded"
                                >
                                    <FolderOpen className="w-3 h-3" />
                                </button>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                accept={activeTab === 'image' ? 'image/*' : 'video/*'}
                                className="hidden"
                            />
                        </div>
                    </div>
                </div>

                {/* Right panel - AI Detection Results */}
                <div className="w-1/2 p-4 flex flex-col">
                    {/* Action Buttons */}
                    <div className="mb-4 space-y-2">
                        {activeTab === 'image' ? (
                            <button
                                onClick={analyzeImage}
                                disabled={apiLoading || !uploadedFile || fileType !== 'image'}
                                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded transition-colors"
                            >
                                {apiLoading ? 'Đang phân tích...' : 'Phân tích ảnh'}
                            </button>
                        ) : (
                            <button
                                onClick={analyzeVideo}
                                disabled={apiLoading || !uploadedFile || fileType !== 'video'}
                                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded transition-colors"
                            >
                                {apiLoading ? 'Đang phân tích...' : 'Phân tích video'}
                            </button>
                        )}
                        
                        {/* Legacy Detect button for backward compatibility */}
                        {/* <button
                            onClick={handleRunDetect}
                            disabled={!selectedImage}
                            className="w-full bg-gray-600 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded transition-colors text-sm"
                        >
                            {isRunning ? 'Đang chạy Detect…' : 'Legacy Detect (YOLO)'}
                        </button> */}
                    </div>

                    {/* Progress bar */}
                    {apiLoading && (
                        <div className="mb-4 bg-gray-700 rounded-lg p-3">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-gray-300">AI Analysis Progress</span>
                                <span className="text-sm text-blue-400">{apiProgress}%</span>
                            </div>
                            <div className="w-full bg-gray-600 rounded-full h-2 mb-2">
                                <div
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${apiProgress}%` }}
                                ></div>
                            </div>
                            <div className="text-xs text-gray-400">
                                {apiProgress < 30 ? 'Loading image...' :
                                    apiProgress < 60 ? 'Analyzing...' :
                                        apiProgress < 90 ? 'Processing results...' : 'Finalizing...'}
                            </div>
                        </div>
                    )}

                    {/* Detection Result */}
                    {detectionResult && (
                        <div className="mb-4 bg-gray-800 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                                <h4 className="text-sm font-medium text-gray-300">Kết quả phân tích</h4>
                                {getPredictionIcon(detectionResult.prediction)}
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Result:</span>
                                    <span className={`font-medium ${detectionResult.prediction === 'real' ? 'text-green-400' : 'text-red-400'}`}>
                                        {detectionResult.prediction === 'real' ? (activeTab === 'image' ? 'Real Image' : 'Real Video') : 'AI Generated'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Real Confidence:</span>
                                    <span className={`font-medium ${getConfidenceColor(detectionResult.confidence.real)}`}>
                                        {(detectionResult.confidence.real * 100).toFixed(1)}%
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">AI Confidence:</span>
                                    <span className={`font-medium ${getConfidenceColor(detectionResult.confidence.fake)}`}>
                                        {(detectionResult.confidence.fake * 100).toFixed(1)}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex justify-center space-x-2 mb-4">
                        <button
                            onClick={clearAll}
                            className="bg-gray-600 hover:bg-gray-500 p-2 rounded"
                            title="Clear All"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Result display area */}
                    <div className="flex-1 bg-gray-700 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center overflow-hidden">
                        {filePreview ? (
                            <div className="w-full h-full p-4 flex items-center justify-center">
                                {fileType === 'image' ? (
                                    <img
                                        src={filePreview}
                                        alt="Uploaded file"
                                        className="max-w-full max-h-full w-auto h-auto object-contain rounded"
                                        style={{
                                            maxWidth: '100%',
                                            maxHeight: '100%',
                                            width: 'auto',
                                            height: 'auto'
                                        }}
                                    />
                                ) : (
                                    <video
                                        ref={videoRef}
                                        src={filePreview}
                                        className="max-w-full max-h-full w-auto h-auto object-contain rounded"
                                        controls
                                    />
                                )}
                            </div>
                        ) : (
                            <div className="text-center text-gray-400">
                                <div className="w-16 h-16 bg-gray-600 rounded mx-auto mb-4 flex items-center justify-center">
                                    <Upload className="w-8 h-8" />
                                </div>
                                {activeTab === 'image' ? (
                                    <>
                                        <p>Tải ảnh để phân tích</p>
                                        <p className="text-sm mt-2">Chỉ hỗ trợ phân tích ảnh AI/Real</p>
                                    </>
                                ) : (
                                    <>
                                        <p>Tải video để phân tích</p>
                                        <p className="text-sm mt-2">Chỉ hỗ trợ phân tích video Deepfake</p>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Legacy result display for backward compatibility */}
                    {result && !detectionResult && (
                        <div className="mt-4 p-4 bg-gray-800 rounded-lg">
                            <h4 className="text-sm font-medium text-gray-300 mb-2">Legacy Detection Result</h4>
                            {result.status === 'success' && (
                                <div className="w-full max-w-md">
                                    <p className="text-green-400 text-sm mb-2">{result.message}</p>
                                    <ul className="divide-y divide-gray-700 border border-gray-700 rounded">
                                        {result.details.map((item, idx) => (
                                            <li key={idx} className="p-3 flex items-center justify-between">
                                                <span className="text-gray-200 text-sm">{item.label}</span>
                                                <span className="text-gray-400 text-sm">{Math.round(item.confidence * 100)}%</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {result.status === 'error' && (
                                <p className="text-red-400 text-sm">{result.message}</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Detect;


