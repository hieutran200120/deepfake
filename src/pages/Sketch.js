import React, { useState, useEffect } from 'react';
import { Upload } from 'lucide-react';
import Slider from '../components/Slider';

const Sketch = ({ prompt, negativePrompt, isGenerating }) => {
    const [sketchImage, setSketchImage] = useState(null);
    const [sketchStrength, setSketchStrength] = useState(0.7);

    const handleSketchUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setSketchImage(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Save data to window object whenever it changes
    useEffect(() => {
        window.sketchData = {
            sketchImage,
            sketchStrength,
            prompt,
            negativePrompt
        };
    }, [sketchImage, sketchStrength, prompt, negativePrompt]);

    return (
        <div className="space-y-4">
            <div className="text-center text-gray-400 py-8">
                <div className="text-4xl mb-4">✏️</div>
                <h3 className="text-lg font-medium mb-2">Sketch Mode</h3>
                <p className="text-sm">Upload a sketch and generate image from it</p>
            </div>
            
            {/* Sketch Upload */}
            <div>
                <label className="block text-sm text-gray-300 mb-2">Upload Sketch</label>
                <div className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleSketchUpload}
                        className="hidden"
                        id="sketch-upload"
                    />
                    <label htmlFor="sketch-upload" className="cursor-pointer">
                        <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm text-gray-400">Click to upload sketch</p>
                    </label>
                </div>
                {sketchImage && (
                    <div className="mt-2">
                        <img 
                            src={sketchImage} 
                            alt="Sketch" 
                            className="w-32 h-32 object-cover rounded border border-gray-600"
                        />
                    </div>
                )}
            </div>

            {/* Sketch Settings */}
            <Slider
                label="Sketch strength"
                value={sketchStrength}
                onChange={setSketchStrength}
                min={0.1}
                max={1.0}
                step={0.1}
            />
        </div>
    );
};

export default Sketch;
