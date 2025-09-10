// API configuration and common functions
  const API_BASE_URL = 'http://127.0.0.1:7860';
 const API_BASE_URL_GENERATE = 'http://localhost:8000';

// Test API connection
export const testConnection = async (endpoint = API_BASE_URL) => {
    try {
        const response = await fetch(`${endpoint}/sdapi/v1/options`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        return response.ok;
    } catch (error) {
        console.error('API connection failed:', error);
        return false;
    }
};

// Get available models
export const getAvailableModels = async (endpoint = API_BASE_URL) => {
    try {
        const response = await fetch(`${endpoint}/sdapi/v1/sd-models`);
        if (response.ok) {
            const modelsData = await response.json();
            return modelsData.map(model => model.title);
        }
        return [];
    } catch (error) {
        console.error('Failed to load models:', error);
        return [];
    }
};

// Get current options
export const getCurrentOptions = async (endpoint = API_BASE_URL) => {
    try {
        const response = await fetch(`${endpoint}/sdapi/v1/options`);
        if (response.ok) {
            return await response.json();
        }
        return {};
    } catch (error) {
        console.error('Failed to load options:', error);
        return {};
    }
};

// Generate image from text
// export const generateTextToImage = async (params, endpoint = API_BASE_URL) => {
//     try {
//         const response = await fetch(`${endpoint}/text-only`, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//             body: JSON.stringify(params)
//         });
        
//         if (response.ok) {
//             return await response.json();
//         }
//         throw new Error('Generation failed');
//     } catch (error) {
//         console.error('Text to image generation failed:', error);
//         throw error;
//     }
// };

// Generate image from text only (new endpoint)
export const generateTextOnly = async (params, endpoint = API_BASE_URL_GENERATE) => {
    try {
        // Convert params to FormData for the /text-only endpoint
        const formData = new FormData();
        formData.append('prompt', params.prompt || '');
        formData.append('num_samples', params.num_samples || 4);
        formData.append('num_inference_steps', params.num_inference_steps || 50);
        formData.append('seed', params.seed || 42);
        formData.append('guidance_scale', params.guidance_scale || 7.5);
        formData.append('height', params.height || 512);
        formData.append('width', params.width || 512);
        formData.append('translate_from_vi', params.translate_from_vi || false);

        const response = await fetch(`${endpoint}/text-only`, {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const textResult = await response.text(); 
            return {
                status: 'success',
                message: 'Text generated successfully',
                data: { textResult },
            };
        }
        throw new Error('Text-only generation failed');
    } catch (error) {
        console.error('Text-only generation failed:', error);
        throw error;
    }
};

// Generate image from image (multipart/form-data)
// export const generateImageToImage = async (params, endpoint = API_BASE_URL) => {
//     try {
//         const { reference_image, prompt, num_samples = 4, num_inference_steps = 50, seed = 42, scale = 0.6, translate_from_vi = false } = params || {};

//         if (!reference_image || !prompt) {
//             throw new Error('Both reference_image and prompt are required');
//         }

//         const formData = new FormData();

//         // reference_image can be a File/Blob or a base64 data URL string
//         if (reference_image instanceof Blob) {
//             formData.append('reference_image', reference_image, 'reference.png');
//         } else if (typeof reference_image === 'string' && reference_image.startsWith('data:')) {
//             // Convert data URL to Blob
//             const byteString = atob(reference_image.split(',')[1]);
//             const mimeString = reference_image.split(',')[0].split(':')[1].split(';')[0];
//             const ab = new ArrayBuffer(byteString.length);
//             const ia = new Uint8Array(ab);
//             for (let i = 0; i < byteString.length; i++) {
//                 ia[i] = byteString.charCodeAt(i);
//             }
//             const blob = new Blob([ab], { type: mimeString || 'image/png' });
//             formData.append('reference_image', blob, 'reference.png');
//         } else {
//             throw new Error('reference_image is required and must be a File/Blob or base64 data URL');
//         }

//         formData.append('prompt', prompt);
//         formData.append('num_samples', String(num_samples));
//         formData.append('num_inference_steps', String(num_inference_steps));
//         formData.append('seed', String(seed));
//         formData.append('scale', String(scale));
//         formData.append('translate_from_vi', String(translate_from_vi));

//         const response = await fetch(`${endpoint}/img2img`, {
//             method: 'POST',
//             body: formData,
//         });

//         if (response.ok) {
//             // Convert blob to base64 data URL and wrap in JSON-like structure
//             const blob = await response.blob();
//             const base64 = await new Promise((resolve, reject) => {
//                 const reader = new FileReader();
//                 reader.onloadend = () => resolve(reader.result);
//                 reader.onerror = reject;
//                 reader.readAsDataURL(blob);
//             });
//             return {
//                 status: 'success',
//                 message: 'Images generated successfully',
//                 data: { image: base64 },
//             };
//         }
//         throw new Error('Image to image generation failed');
//     } catch (error) {
//         console.error('Image to image generation failed:', error);
//         throw error;
//     }
// };

// Face swap API (multipart/form-data; images only)
export const performFaceSwap = async (params, endpoint = API_BASE_URL) => {
    try {
        const { source_face, target_face, use_mask = false, no_logo = false, crop_size = 512 } = params || {};

        if (!source_face || !target_face) {
            throw new Error('Both source_face and target_face are required for face swap');
        }

        const toBlobFromDataUrl = (dataUrl, fallbackMime = 'image/png') => {
            if (dataUrl instanceof Blob) return dataUrl;
            if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
                const [meta, base64] = dataUrl.split(',');
                const mime = (meta.split(':')[1] || '').split(';')[0] || fallbackMime;
                const byteString = atob(base64);
                const arrayBuffer = new ArrayBuffer(byteString.length);
                const uint8Array = new Uint8Array(arrayBuffer);
                for (let i = 0; i < byteString.length; i++) {
                    uint8Array[i] = byteString.charCodeAt(i);
                }
                return new Blob([arrayBuffer], { type: mime });
            }
            throw new Error('Images must be provided as base64 data URLs or Blob');
        };

        const formData = new FormData();
        formData.append('source_image', toBlobFromDataUrl(source_face), 'source.png');
        formData.append('target_image', toBlobFromDataUrl(target_face), 'target.png');

        const query = new URLSearchParams({
            use_mask: String(Boolean(use_mask)),
            no_logo: String(Boolean(no_logo)),
            crop_size: String(crop_size || 512),
        }).toString();

        const response = await fetch(`${endpoint}/simswap/face_swap_file?${query}`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            throw new Error(`Face swap failed with status ${response.status}`);
        }

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
            return await response.json();
        }

        // Assume image blob
        const blob = await response.blob();
        const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
        return {
            status: 'success',
            message: 'Face swapped successfully',
            data: { image: base64 },
        };
    } catch (error) {
        console.error('Face swap failed:', error);
        throw error;
    }
};

// Video face swap API (multipart/form-data; image + video)
export const performVideoSwapAsync = async (params, endpoint = API_BASE_URL) => {
    try {
        const { source_face, video_file, use_mask = false, no_logo = false, crop_size = 512 } = params || {};

        if (!source_face || !video_file) {
            throw new Error('Both source_face (image) and video_file (video) are required for video swap');
        }

        const toBlobFromDataUrl = (dataUrl, fallbackMime = 'application/octet-stream') => {
            if (dataUrl instanceof Blob) return dataUrl;
            if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
                const [meta, base64] = dataUrl.split(',');
                const mime = (meta.split(':')[1] || '').split(';')[0] || fallbackMime;
                const byteString = atob(base64);
                const arrayBuffer = new ArrayBuffer(byteString.length);
                const uint8Array = new Uint8Array(arrayBuffer);
                for (let i = 0; i < byteString.length; i++) {
                    uint8Array[i] = byteString.charCodeAt(i);
                }
                return new Blob([arrayBuffer], { type: mime });
            }
            return null;
        };

        const toBlobFromUrl = async (url) => {
            const res = await fetch(url);
            const blob = await res.blob();
            return blob;
        };

        const formData = new FormData();

        // Helper to append different value kinds
        const appendFileLike = async (fieldName, value, defaultName, defaultMime) => {
            if (!value) return false;
            if (value instanceof File) {
                formData.append(fieldName, value, value.name || defaultName);
                return true;
            }
            if (value instanceof Blob) {
                const blobWithType = value.type ? value : new Blob([value], { type: defaultMime });
                formData.append(fieldName, blobWithType, defaultName);
                return true;
            }
            if (typeof value === 'string' && value.startsWith('data:')) {
                const blob = toBlobFromDataUrl(value, defaultMime);
                if (blob) {
                    formData.append(fieldName, blob, defaultName);
                    return true;
                }
            }
            if (typeof value === 'string') {
                const blob = await toBlobFromUrl(value);
                formData.append(fieldName, blob, defaultName);
                return true;
            }
            return false;
        };

        const sourceOk = await appendFileLike('source_image', source_face, 'source.png', 'image/png');
        const videoOk = await appendFileLike('video_file', video_file, 'input.mp4', 'video/mp4');
        if (!sourceOk) throw new Error('Invalid source_face format');
        if (!videoOk) throw new Error('Invalid video_file format');

        // Debug: verify form data actually has entries (helps diagnose when user reports missing files)
        try {
            const entries = [];
            // eslint-disable-next-line no-undef
            for (const [key, val] of formData.entries()) {
                const desc = val && typeof val === 'object' && 'size' in val ? `${key}: ${val.type || 'blob'} ${val.size} bytes` : `${key}: ${String(val)}`;
                entries.push(desc);
            }
            if (typeof window !== 'undefined' && window && window.console) {
                console.log('[performVideoSwapAsync] FormData entries =>', entries);
            }
        } catch {}

        const query = new URLSearchParams({
            use_mask: String(Boolean(use_mask)),
            no_logo: String(Boolean(no_logo)),
            crop_size: String(crop_size || 512),
        }).toString();

        // Try multiple endpoints to avoid 404 differences across deployments
        const endpointPaths = [
            '/slanway/instant_video_swap',
        ];
        let response = null;
        let usedUrl = null;
        for (const path of endpointPaths) {
            const url = `${endpoint}${path}?${query}`;
            try {
                const res = await fetch(url, { method: 'POST', body: formData });
                if (res.status === 404) {
                    continue; // try next
                }
                response = res;
                usedUrl = url;
                break;
            } catch (e) {
                continue;
            }
        }

        if (!response) {
            throw new Error('Video face swap request failed: endpoint not found (404) on all tried paths');
        }
        if (!response.ok) {
            throw new Error(`Video face swap failed with status ${response.status}`);
        }

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
            // Some deployments return JSON that contains a URL to the mp4.
            // Try to follow that URL and produce a playable blob URL and base64.
            const json = await response.json();
            const candidateUrls = [
                json?.url,
                json?.video_url,
                json?.download_url,
                json?.file_url,
                json?.data?.url,
                json?.data?.video_url,
                json?.data?.download_url,
                json?.data?.file_url,
            ].filter((u) => typeof u === 'string' && u.length > 0);
            if (candidateUrls.length > 0) {
                const fileRes = await fetch(candidateUrls[0]);
                const blob = await fileRes.blob();
                const blobUrl = URL.createObjectURL(blob);
                const base64 = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
                return {
                    status: 'success',
                    message: 'Video swapped successfully',
                    data: { video: base64, blobUrl, filename: undefined, usedUrl },
                };
            }
            // If no file URL is present, bubble the JSON back to caller
            return json;
        }

        // If the API responds with the video blob directly
        let blob = await response.blob();
        // Force correct mime so players can decode if server returns octet-stream
        if (!(blob && typeof blob.type === 'string' && blob.type.includes('video'))) {
            blob = new Blob([blob], { type: 'video/mp4' });
        }
        const blobUrl = URL.createObjectURL(blob);
        const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });

        // Try to capture filename from Content-Disposition
        const disposition = response.headers.get('content-disposition') || '';
        let filename = null;
        const match = disposition.match(/filename\s*=\s*([^;]+)/i);
        if (match && match[1]) {
            filename = match[1].replace(/\"/g, '').trim();
        }

        return {
            status: 'success',
            message: 'Video swapped successfully',
            data: { video: base64, blobUrl, filename, usedUrl },
        };
    } catch (error) {
        console.error('Video face swap failed:', error);
        throw error;
    }
};

// Progress tracking
export const getProgress = async (endpoint = API_BASE_URL) => {
    try {
        const response = await fetch(`${endpoint}/sdapi/v1/progress`);
        if (response.ok) {
            return await response.json();
        }
        return null;
    } catch (error) {
        console.error('Failed to get progress:', error);
        return null;
    }
};

// Generate image from text with reference image (IP-Adapter)
export const generateTextWithImage = async (params, endpoint = API_BASE_URL_GENERATE) => {
    try {
        const { reference_image, prompt, num_samples = 1, num_inference_steps = 50, seed = 42, scale = 0.6, translate_from_vi = false } = params || {};

        const formData = new FormData();

        // reference_image can be a File/Blob or a base64 data URL string
        if (reference_image instanceof Blob) {
            formData.append('reference_image', reference_image, 'reference.png');
        } else if (typeof reference_image === 'string' && reference_image.startsWith('data:')) {
            // Convert data URL to Blob
            const byteString = atob(reference_image.split(',')[1]);
            const mimeString = reference_image.split(',')[0].split(':')[1].split(';')[0];
            const ab = new ArrayBuffer(byteString.length);
            const ia = new Uint8Array(ab);
            for (let i = 0; i < byteString.length; i++) {
                ia[i] = byteString.charCodeAt(i);
            }
            const blob = new Blob([ab], { type: mimeString || 'image/png' });
            formData.append('reference_image', blob, 'reference.png');
        } else {
            throw new Error('reference_image is required and must be a File/Blob or base64 data URL');
        }

        formData.append('prompt', prompt || '');
        formData.append('num_samples', String(num_samples));
        formData.append('num_inference_steps', String(num_inference_steps));
        formData.append('seed', String(seed));
        formData.append('scale', String(scale));
        formData.append('translate_from_vi', String(translate_from_vi));

        const response = await fetch(`${endpoint}/text-with-image`, {
            method: 'POST',
            body: formData,
        });

        if (response.ok) {
            const textResult = await response.text(); 
            return {
                status: 'success',
                message: 'Text generated successfully',
                data: { textResult },
            };
        }
        throw new Error('Text-with-image generation failed');
    } catch (error) {
        console.error('Text-with-image generation failed:', error);
        throw error;
    }
};
