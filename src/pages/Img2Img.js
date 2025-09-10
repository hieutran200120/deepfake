import React, { useState, useEffect, useRef } from 'react';
import { Upload, FolderOpen } from 'lucide-react';
import Slider from '../components/Slider';
import Dropdown from '../components/Dropdown';


const Img2Img = ({ prompt, negativePrompt, isGenerating }) => {
    const [sourceImage, setSourceImage] = useState(null);
    const [denoisingStrength, setDenoisingStrength] = useState(0.7);
    const [samplingMethod, setSamplingMethod] = useState('Euler');
    const [numInferenceSteps, setNumInferenceSteps] = useState(50);
    const [numSamples, setNumSamples] = useState(1);
    const [width, setWidth] = useState(512);
    const [height, setHeight] = useState(512);
    const [cfgScale, setCfgScale] = useState(7);
    const [sourceFace, setSourceFace] = useState(null);
    const [sourceType, setSourceType] = useState(null); // 'image' | 'video'
    const sourceImageRef = useRef(null);

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setSourceImage(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSourceFaceUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (file.type && file.type.startsWith('video/')) {
            const objectUrl = URL.createObjectURL(file);
            setSourceFace(objectUrl);
            setSourceType('video');
            setSourceImage(null);
        } else {
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target?.result || null;
                setSourceFace(dataUrl);
                setSourceType('image');
                setSourceImage(dataUrl);
            };
            reader.readAsDataURL(file);
        }
    };

    // Save data to window object whenever it changes
    useEffect(() => {
        window.img2imgData = {
            sourceImage,
            denoisingStrength,
            samplingMethod,
            numInferenceSteps,
            numSamples,
            width,
            height,
            cfgScale,
            prompt,
            negativePrompt,
            scale: 0.6,
        };
    }, [sourceImage, denoisingStrength, samplingMethod, numInferenceSteps, numSamples, width, height, cfgScale, prompt, negativePrompt]);

    return (
        <div className="space-y-4">  
            {/* Image Upload */}
            <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm text-gray-300">Source Image/Video</label>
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
                                            <span className="text-gray-400 text-center">Click to upload source image/video</span>
                                        </>
                                    )}
                                </div>
                                <div className="absolute bottom-2 right-2">
                                    <button
                                        onClick={() => sourceImageRef.current?.click()}
                                        className="p-1.5 text-gray-400 hover:text-white bg-gray-800 rounded"
                                    >
                                        <FolderOpen className="w-3 h-3" />
                                    </button>
                                </div>
                                <input
                                    type="file"
                                    ref={sourceImageRef}
                                    onChange={handleSourceFaceUpload}
                                    accept="image/*,video/*"
                                    className="hidden"
                                />
                            </div>
                        </div>

           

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

            {/* Scale (IP-Adapter) */}
            <Slider
                label="Scale"
                value={0.6}
                onChange={(value) => {
                    // Update the scale in window.img2imgData
                    if (window.img2imgData) {
                        window.img2imgData.scale = value;
                    }
                }}
                min={0}
                max={1}
                step={0.05}
            />

            {/* Seed */}
            <div>
                <label className="block text-sm text-gray-300 mb-2">Seed</label>
                <div className="flex space-x-2">
                    <input
                        type="number"
                        value={42}
                        onChange={(e) => {
                            const value = parseInt(e.target.value);
                            if (window.img2imgData) {
                                window.img2imgData.seed = value;
                            }
                        }}
                        className="flex-1 bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <button
                        onClick={() => {
                            const randomSeed = Math.floor(Math.random() * 1000000000);
                            if (window.img2imgData) {
                                window.img2imgData.seed = randomSeed;
                            }
                        }}
                        className="bg-gray-600 hover:bg-gray-500 p-2 rounded"
                    >
                        🎲
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Img2Img;