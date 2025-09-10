import React, { useState } from 'react';
import { ChevronDown, Upload, Download, RefreshCw, Dice6, Recycle, RotateCcw, Copy, FolderOpen, Star, MousePointer2, Sparkles, X } from 'lucide-react';
import Dropdown from '../components/Dropdown';
import Slider from '../components/Slider';
import Sketch from './Sketch';
import Img2Img from './Img2Img';
import SwapFace from './SwapFace';
import { generateTextOnly, generateTextWithImage, performFaceSwap, performVideoSwapAsync } from '../server/api';

const Text2Img = () => {
    const [prompt, setPrompt] = useState('');
    const [negativePrompt, setNegativePrompt] = useState('');
    const [activeSubTab, setActiveSubTab] = useState('txt2img');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedImages, setGeneratedImages] = useState([]);
    const [generationProgress, setGenerationProgress] = useState(0);
    const [progressText, setProgressText] = useState('');

    // IP-Adapter Model Settings
    const [numSamples, setNumSamples] = useState(1);
    const [width, setWidth] = useState(512);
    const [height, setHeight] = useState(512);
    const [numInferenceSteps, setNumInferenceSteps] = useState(50);
    const [seed, setSeed] = useState(42);
    const [clipImageEmbeds, setClipImageEmbeds] = useState(null);

    // Additional settings
    const [samplingMethod, setSamplingMethod] = useState('Euler');
    const [cfgScale, setCfgScale] = useState(7);
    const [restoreFaces, setRestoreFaces] = useState(false);
    const [tiling, setTiling] = useState(false);

    // Options arrays
    //const samplingMethods = ['Euler', 'Euler a', 'LMS', 'Heun', 'DPM2', 'DPM2 a', 'DPM++ 2S a', 'DPM++ 2M', 'DPM++ SDE', 'DPM fast', 'DPM adaptive', 'LMS Karras', 'DPM2 Karras', 'DPM2 a Karras', 'DPM++ 2S a Karras', 'DPM++ 2M Karras', 'DPM++ SDE Karras', 'DDIM', 'PLMS'];

    const subTabs = [
        { id: 'txt2img', label: 'txt2img' },
        { id: 'sketch', label: 'Sketch' },
        { id: 'img2img', label: 'img2img' },
        { id: 'swapface', label: 'swapface' },
    ];

    const startProgressTracking = () => {
        setGenerationProgress(0);
        setProgressText('Starting generation...');
    };

    const stopProgressTracking = () => {
        setGenerationProgress(0);
        setProgressText('');
    };

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setClipImageEmbeds(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Helper function to parse API response
    const parseApiResponse = (result) => {
        console.log('Raw API Response:', result);

        let parsedData = null;

        // Check if response has textResult (JSON string format)
        if (result?.data?.textResult) {
            try {
                parsedData = JSON.parse(result.data.textResult);
                console.log('Parsed textResult:', parsedData);
            } catch (parseError) {
                console.error('Error parsing textResult JSON:', parseError);
                console.log('Raw textResult:', result.data.textResult);
                return [];
            }
        } else {
            // Direct response format
            parsedData = result?.data || result;
        }

        // Extract images from various possible locations
        let images = [];

        if (parsedData?.images && Array.isArray(parsedData.images)) {
            images = parsedData.images;
        } else if (parsedData?.image) {
            images = [parsedData.image];
        } else if (result?.images && Array.isArray(result.images)) {
            images = result.images;
        } else if (result?.image) {
            images = [result.image];
        }

        console.log('Extracted images:', images);

        // Convert to data URLs if needed
        const imageUrls = images.map(img => {
            if (typeof img === 'string') {
                if (img.startsWith('data:')) {
                    return img; // Already a data URL
                } else {
                    return `data:image/png;base64,${img}`; // Add prefix
                }
            }
            return null;
        }).filter(Boolean);

        console.log('Final image URLs:', imageUrls);
        return imageUrls;
    };

    // Decide whether a URL points to a video
    const isVideoUrl = (url) => {
        if (!url || typeof url !== 'string') return false;

        // Blob URL
        if (url.startsWith('blob:')) return true;

        // Data URL video
        if (url.startsWith('data:video/')) return true;

        // File extension
        return /\.(mp4|webm|avi|mov|wmv|flv|mkv)$/i.test(url);
    };

    // Hàm kiểm tra base64 có phải video không
    const isLikelyVideoBase64 = (base64String) => {
        // Làm sạch base64
        const cleanBase64 = base64String.replace(/[^A-Za-z0-9+/=]/g, '');

        // Kiểm tra điều kiện cơ bản
        if (cleanBase64.length < 5000 || !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
            return false;
        }
        // Video base64 thường có đặc điểm riêng
        try {
            // Giải mã phần đầu để kiểm tra signature
            const decoded = atob(cleanBase64.substring(0, 20));
            // MP4 video thường có 'ftyp' hoặc 'moov' ở đầu
            if (decoded.includes('ftyp') || decoded.includes('moov')) {
                return true;
            }
            // Video base64 thường rất dài (hơn 50k ký tự)
            if (cleanBase64.length > 50000) {
                return true;
            }
            // Video thường bắt đầu bằng nhiều 'A'
            if (cleanBase64.startsWith('AAAA') || cleanBase64.startsWith('AAA')) {
                return true;
            }
        } catch (error) {
            // Fallback: kiểm tra độ dài và pattern đơn giản
            return cleanBase64.length > 100000;
        }

        return false;
    };

    const handleVideoLoaded = (e) => {
        try {
            const vid = e.currentTarget;
            console.log('[video] metadata loaded:', { duration: vid.duration, videoWidth: vid.videoWidth, videoHeight: vid.videoHeight });
        } catch { }
    };

    const handleVideoError = (e) => {
        const err = e.currentTarget?.error;
        console.error('[video] error:', err);
        // Optional quick hint for the user
        alert('Video không phát được. Có thể file rỗng hoặc định dạng không hợp lệ từ server. Vui lòng kiểm tra lại backend.');
    };

    const handleGenerate = async () => {
        setIsGenerating(true);
        setGeneratedImages([]);
        startProgressTracking();

        let payload = {};
        let isVideoSwap = false;

        switch (activeSubTab) {
            case 'txt2img':
                payload = {
                    prompt: prompt,
                    num_samples: numSamples,
                    num_inference_steps: numInferenceSteps,
                    seed: seed,
                    guidance_scale: cfgScale,
                    height: height,
                    width: width,
                    translate_from_vi: false
                };
                break;
            case 'sketch':
                // Get data from Sketch component
                const sketchData = window.sketchData || {};
                payload = {
                    prompt: prompt,
                    negative_prompt: negativePrompt,
                    sketch_image: sketchData.sketchImage,
                    sketch_strength: sketchData.sketchStrength,
                    num_samples: numSamples,
                    width: width,
                    height: height,
                    num_inference_steps: numInferenceSteps,
                    seed: seed,
                    sampler_name: samplingMethod,
                    cfg_scale: cfgScale
                };
                break;
            case 'img2img':
                // Get data from Img2Img component
                const img2imgData = window.img2imgData || {};
                payload = {
                    // Align with requested API shape for /text-with-image endpoint
                    reference_image: img2imgData.sourceImage,
                    prompt: prompt,
                    num_samples: img2imgData.numSamples || 4,
                    num_inference_steps: img2imgData.numInferenceSteps || 50,
                    seed: img2imgData.seed || 42,
                    scale: img2imgData.scale ?? 0.6,
                    translate_from_vi: false
                };
                break;
            case 'swapface':
                // Get data from SwapFace component
                const swapFaceData = window.swapFaceData || {};
                if (swapFaceData.outputType === 'video') {
                    // Video swap requires: source = image, target = video
                    if (swapFaceData.sourceType !== 'image' || swapFaceData.targetType !== 'video') {
                        alert('For video swap: please select Source as image and Target as video.');
                        setIsGenerating(false);
                        stopProgressTracking();
                        return;
                    }
                    isVideoSwap = true;
                    payload = {
                        // Prefer File objects; fallback to base64/object URL
                        source_face: swapFaceData.sourceImageFile || swapFaceData.sourceFace,
                        video_file: swapFaceData.targetVideoFile || swapFaceData.targetVideoData || swapFaceData.targetVideo,
                        use_mask: swapFaceData.useMask,
                        no_logo: swapFaceData.noLogo,
                        crop_size: swapFaceData.cropSize,
                    };
                } else {
                    // Image swap requires: source = image, target = image
                    if (swapFaceData.sourceType !== 'image' || swapFaceData.targetType !== 'image') {
                        alert('For image swap: please select images for both Source and Target.');
                        setIsGenerating(false);
                        stopProgressTracking();
                        return;
                    }
                    payload = {
                        source_face: swapFaceData.sourceFace,
                        target_face: swapFaceData.targetFace,
                        use_mask: swapFaceData.useMask,
                        no_logo: swapFaceData.noLogo,
                        crop_size: swapFaceData.cropSize,
                    };
                }
                break;
            default:
                break;
        }

        try {
            if (activeSubTab === 'txt2img') {
                const result = await generateTextOnly(payload);
                const imageUrls = parseApiResponse(result);

                if (imageUrls.length > 0) {
                    setGeneratedImages(imageUrls);
                } else {
                    console.error('No images found in response');
                    alert('No images found in API response');
                }

                setGenerationProgress(100);
                setProgressText('Generation complete!');
            } else if (activeSubTab === 'img2img') {
                const result = await generateTextWithImage(payload);
                const imageUrls = parseApiResponse(result);

                if (imageUrls.length > 0) {
                    setGeneratedImages(imageUrls);
                } else {
                    console.error('No images found in response');
                    alert('No images found in API response');
                }

                setGenerationProgress(100);
                setProgressText('Generation complete!');
            } else if (activeSubTab === 'swapface') {
                if (isVideoSwap) {
                    const resp = await performVideoSwapAsync(payload);
                    const data = resp?.data || resp || {};

                    console.log('Raw video response:', data); // Debug log

                    if (data && data.video_base64) {
                        // BE trả về base64 thuần, cần thêm prefix
                        const videoUrl = data.video_base64.startsWith('data:')
                            ? data.video_base64
                            : `data:video/mp4;base64,${data.video_base64}`;

                        console.log('Final video URL length:', videoUrl.length); // Debug log
                        console.log('Video URL preview:', videoUrl.substring(0, 50) + '...'); // Debug log

                        setGeneratedImages([videoUrl]);
                    } else {
                        console.error('No video_base64 found in response:', data);
                        alert('No video data received from server');
                    }
                } else {
                    // Image swap logic giữ nguyên
                    const responseData = await performFaceSwap(payload);
                    const data = responseData?.data || responseData || {};
                    const images = data.images || (data.image ? [data.image] : []);
                    const imageUrls = images.map((img) => (
                        typeof img === 'string' && !img.startsWith('data:')
                            ? `data:image/png;base64,${img}`
                            : img
                    ));
                    setGeneratedImages(imageUrls);
                }
                setGenerationProgress(100);
                setProgressText('Generation complete!');
            }
        } catch (error) {
            console.error('Error generating image:', error);
            alert(`Error generating image: ${error.message || 'Please check API server.'}`);
        } finally {
            setIsGenerating(false);
            setTimeout(() => {
                stopProgressTracking();
            }, 2000);
        }
    };

    // Download single image function
    const downloadImage = (imageUrl, index) => {
        const link = document.createElement('a');
        link.href = imageUrl;
        const ext = isVideoUrl(imageUrl) ? 'mp4' : 'png';
        link.download = `generated_${index + 1}_${Date.now()}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Download all images
    const downloadAllImages = () => {
        generatedImages.forEach((imageUrl, index) => {
            setTimeout(() => downloadImage(imageUrl, index), index * 100);
        });
    };

    // Render different content based on active tab
    const renderTabContent = () => {
        switch (activeSubTab) {
            case 'txt2img':
                return (
                    <div className="space-y-4">
                        {/* Num Inference Steps */}
                        <Slider
                            label="Num inference steps"
                            value={numInferenceSteps}
                            onChange={setNumInferenceSteps}
                            min={1}
                            max={100}
                        />

                        {/* Num Samples */}
                        <Slider
                            label="Num samples"
                            value={numSamples}
                            onChange={setNumSamples}
                            min={1}
                            max={10}
                        />

                        {/* Width and Height */}
                        <div className="grid grid-cols-2 gap-4">
                            <Slider
                                label="Width"
                                value={width}
                                onChange={setWidth}
                                min={64}
                                max={2048}
                                step={64}
                            />
                            <Slider
                                label="Height"
                                value={height}
                                onChange={setHeight}
                                min={64}
                                max={2048}
                                step={64}
                            />
                        </div>

                        {/* CFG Scale */}
                        <Slider
                            label="CFG Scale"
                            value={cfgScale}
                            onChange={setCfgScale}
                            min={1}
                            max={30}
                            step={0.5}
                        />

                        {/* Seed */}
                        <div>
                            <label className="block text-sm text-gray-300 mb-2">Seed</label>
                            <div className="flex space-x-2">
                                <input
                                    type="number"
                                    value={seed}
                                    onChange={(e) => setSeed(parseInt(e.target.value))}
                                    className="flex-1 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                />
                                <button
                                    onClick={() => setSeed(Math.floor(Math.random() * 1000000000))}
                                    className="bg-gray-600 hover:bg-gray-500 p-2 rounded"
                                >
                                    <Dice6 className="w-4 h-4" />
                                </button>
                                <button className="bg-gray-600 hover:bg-gray-500 p-2 rounded">
                                    <Recycle className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                );

            case 'sketch':
                return (
                    <Sketch
                        prompt={prompt}
                        negativePrompt={negativePrompt}
                        isGenerating={isGenerating}
                    />
                );

            case 'img2img':
                return (
                    <Img2Img
                        prompt={prompt}
                        negativePrompt={negativePrompt}
                        isGenerating={isGenerating}
                    />
                );

            case 'swapface':
                return (
                    <SwapFace
                        prompt={prompt}
                        negativePrompt={negativePrompt}
                        isGenerating={isGenerating}
                    />
                );

            default:
                return null;
        }
    };
    const getVideoInfo = (url) => {
        if (isVideoUrl(url)) {
            const parts = url.split(',');
            const header = parts[0]; // data:video/mp4;base64
            const data = parts[1];   // actual base64 data

            return {
                type: 'data-url',
                mimeType: header.split(';')[0].replace('data:', ''), // video/mp4
                encoding: header.includes('base64') ? 'base64' : 'url-encoded',
                size: data ? Math.round(data.length * 0.75) : 0, // Approximate byte size
                sizeFormatted: data ? `${Math.round(data.length * 0.75 / 1024)} KB` : '0 KB'
            };
        }

        return {
            type: 'file-url',
            url: url
        };
    };
    return (
        <div className="min-h-screen bg-gray-800 text-white">
            <div className="flex h-[calc(100vh-120px)]">
                {/* Left Panel - Controls and Inputs */}
                <div className="w-1/2 border-r border-gray-700 p-4 overflow-y-auto">
                    {/* Prompt areas */}
                    <div className="space-y-4 mb-6">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm text-gray-300">Prompt</label>
                                <span className="text-xs text-gray-500">{prompt.length}/75</span>
                            </div>
                            <div className="relative">
                                <textarea
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    placeholder="Enter your prompt here..."
                                    className="w-full h-20 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm resize-none focus:border-blue-500 focus:outline-none"
                                />
                                <div className="absolute bottom-2 right-2 flex space-x-1">
                                    <button className="p-1 text-gray-400 hover:text-white">
                                        <Copy className="w-3 h-3" />
                                    </button>
                                    <button className="p-1 text-gray-400 hover:text-white">
                                        <FolderOpen className="w-3 h-3" />
                                    </button>
                                    <button className="p-1 text-gray-400 hover:text-white">
                                        <Star className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sub tabs */}
                    <div className="border-b border-gray-600 mb-4">
                        <div className="flex space-x-1">
                            {subTabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveSubTab(tab.id)}
                                    className={`px-3 py-2 text-xs font-medium transition-colors ${activeSubTab === tab.id
                                        ? 'text-blue-400 border-b-2 border-blue-400'
                                        : 'text-gray-400 hover:text-gray-300'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tab-specific content */}
                    {renderTabContent()}
                </div>

                {/* Right Panel - Output and Generation */}
                <div className="w-1/2 p-8 flex flex-col min-h-0">
                    {/* Generate Button */}
                    <div className="mb-4">
                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded transition-colors"
                        >
                            {isGenerating ? 'Generating...' : 'Generate'}
                        </button>
                    </div>

                    {/* Progress Bar */}
                    {isGenerating && (
                        <div className="mb-4">
                            <div className="w-full bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${generationProgress}%` }}
                                ></div>
                            </div>
                            <p className="text-sm text-gray-400 mt-1">{progressText}</p>
                        </div>
                    )}

                    {/* Action Icons */}
                    {/* <div className="flex justify-center space-x-4 mb-8">
                        <button className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 focus:outline-none focus:ring-0">
                            📁
                        </button>
                        <button className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 focus:outline-none focus:ring-0">
                            🔄
                        </button>
                        <button
                            onClick={downloadAllImages}
                            disabled={generatedImages.length === 0}
                            className="p-4 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 focus:outline-none focus:ring-0"
                        >
                            ⬇️
                        </button>
                        <button className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 focus:outline-none focus:ring-0">
                            ⭐
                        </button>
                    </div> */}
                    <div className="flex justify-center space-x-2 mb-4">
                        <button className="bg-gray-600 hover:bg-gray-500 p-2 rounded" title="Folder">
                            <FolderOpen className="w-4 h-4" />
                        </button>
                        <button className="bg-gray-600 hover:bg-gray-500 p-2 rounded" title="Refresh">
                            <RefreshCw className="w-4 h-4" />
                        </button>
                        <button className="bg-gray-600 hover:bg-gray-500 p-2 rounded" title="Save">
                            <Download className="w-4 h-4" onClick={downloadAllImages}
                                disabled={generatedImages.length === 0} />
                        </button>
                        <button className="bg-gray-600 hover:bg-gray-500 p-2 rounded" title="Copy">
                            <Copy className="w-4 h-4" />
                        </button>
                        <button className="bg-gray-600 hover:bg-gray-500 p-2 rounded" title="Favorite">
                            <Star className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => {
                                if (generatedImages && generatedImages.length > 0) {
                                    const url = generatedImages[0];
                                    const event = new CustomEvent('set-detect-image', { detail: { url } });
                                    window.dispatchEvent(event);
                                } else {
                                    alert('No generated image to send to Detect');
                                }
                            }}
                            className="bg-gray-600 hover:bg-gray-500 p-2 rounded"
                            title="Select"
                        >
                            <MousePointer2 className="w-4 h-4" />
                        </button>
                        <button className="bg-gray-600 hover:bg-gray-500 p-2 rounded" title="Enhance">
                            <Sparkles className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Generated Image Display Area */}
                    <div className="flex-1 min-h-0 bg-gray-750 rounded-lg border border-gray-600 shadow-lg p-4 overflow-hidden">
                        {generatedImages.length > 0 ? (
                            <div className="w-full h-full">
                                {generatedImages.length === 1 ? (
                                    // Single image display
                                    <div className="w-full h-full flex items-center justify-center overflow-hidden">
                                        {isVideoUrl(generatedImages[0]) ? (
                                            <div className="w-full h-full flex flex-col">
                                                <video
                                                    key={generatedImages[0]}
                                                    controls
                                                    preload="auto"
                                                    playsInline
                                                    onLoadedMetadata={handleVideoLoaded}
                                                    onError={handleVideoError}
                                                    className="flex-1 w-full h-full object-contain rounded"
                                                >
                                                    <source src={generatedImages[0]} type={getVideoInfo(generatedImages[0]).mimeType} />
                                                </video>
                                            </div>
                                        ) : (
                                            <div className="relative group w-full h-full">
                                                <img
                                                    src={generatedImages[0]}
                                                    alt="Generated"
                                                    className="w-full h-full object-contain rounded"
                                                />
                                                <button
                                                    onClick={() => downloadImage(generatedImages[0], 0)}
                                                    className="absolute top-2 right-2 bg-black bg-opacity-50 text-white p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    // Multiple images grid
                                    <div className="grid grid-cols-2 gap-4 h-full">
                                        {generatedImages.map((url, index) => (
                                            <div key={index} className="relative group w-full h-full">
                                                {isVideoUrl(url) ? (
                                                    <div className="w-full h-full flex flex-col">
                                                        <video
                                                            key={url}
                                                            controls
                                                            preload="auto"
                                                            playsInline
                                                            onLoadedMetadata={handleVideoLoaded}
                                                            onError={handleVideoError}
                                                            className="flex-1 w-full h-full object-contain rounded"
                                                        >
                                                            <source src={url} type="video/mp4" />
                                                        </video>
                                                        <div className="mt-2 text-center">
                                                            <a href={url} download={`result_${index + 1}_${Date.now()}.mp4`} className="text-blue-400 hover:underline">Download</a>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <img
                                                            src={url}
                                                            alt={`Generated ${index + 1}`}
                                                            className="w-full h-full object-contain rounded"
                                                        />
                                                        <button
                                                            onClick={() => downloadImage(url, index)}
                                                            className="absolute top-2 right-2 bg-black bg-opacity-50 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <Download className="w-3 h-3" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="w-full h-full border-2 border-dashed border-gray-600 rounded-lg bg-gray-700 flex flex-col items-center justify-center">
                                <div className="text-gray-500 text-center">
                                    <div className="text-6xl mb-6">🎨</div>
                                    <p className="text-xl mb-3 font-medium">Generated images will appear here</p>
                                    <p className="text-sm text-gray-400">Enter a prompt and click Generate to get started</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Text2Img;