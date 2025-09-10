// Deepfake Video Detector API Service - Updated for ResNeXt50+LSTM API
import { getBaseURL, API_CONFIG } from '../config/apiConfig.js';

class DeepfakeDetectorApiService {
    constructor() {
        this.timeout = 120000; // 2 minutes timeout for video processing (increased for LSTM model)
    }

    // Set base URL
    setBaseURL(url) {
        this.baseURL = url;
    }

    // Get base URL
    getBaseURL() {
        return this.baseURL || getBaseURL('DEEPFAKE_DETECTOR');
    }

    // Generic request method
    async request(endpoint, options = {}) {
        const baseURL = this.getBaseURL();
        const url = `${baseURL}${endpoint}`;
        
        const defaultOptions = {
            timeout: this.timeout,
            headers: {
                ...(options.headers || {})
            }
        };

        const config = { ...defaultOptions, ...options };

        // If sending FormData, let the browser set Content-Type with boundary
        if (config.body instanceof FormData && config.headers) {
            delete config.headers['Content-Type'];
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), config.timeout);

            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || errorData.error || errorData.detail || `HTTP error! status: ${response.status}`);
            }

            // Try JSON, fallback to text
            const text = await response.text();
            try { 
                return JSON.parse(text); 
            } catch (_) { 
                return text; 
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Request timeout - video processing taking too long');
            }
            throw error;
        }
    }

    // Absolute URL request (bypass baseURL + endpoint join)
    async requestAbsolute(url, options = {}) {
        const defaultOptions = {
            timeout: this.timeout,
            headers: {
                ...(options.headers || {})
            }
        };

        const config = { ...defaultOptions, ...options };
        if (config.body instanceof FormData && config.headers) {
            delete config.headers['Content-Type'];
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), config.timeout);
            const response = await fetch(url, { ...config, signal: controller.signal });
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || errorData.error || errorData.detail || `HTTP error! status: ${response.status}`);
            }
            
            const text = await response.text();
            try { 
                return JSON.parse(text); 
            } catch (_) { 
                return text; 
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Request timeout - video processing taking too long');
            }
            throw error;
        }
    }

    // ===== DEEPFAKE VIDEO DETECTOR API =====

    // Predict if video is deepfake or real
    async predictVideo(file, numFrames = 10) {
        const formData = new FormData();
        formData.append('video', file);
        
        if (numFrames && numFrames !== 10) {
            // API expects 'num_frames' parameter
            formData.append('num_frames', numFrames.toString());
        }

        const response = await this.request('/predict/video', {
            method: 'POST',
            body: formData,
            headers: {} // Let browser set Content-Type for FormData
        });

        // Transform response to match expected format
        if (response.success && response.data) {
            return {
                success: true,
                prediction: response.data.prediction,
                confidence: response.data.confidence,
                deepfake_probability: response.data.deepfake_percentage,
                real_probability: response.data.real_percentage,
                predicted_class: response.data.predicted_class, // 0=FAKE, 1=REAL
                interpretation: response.data.interpretation,
                certainty: response.data.certainty,
                frames_processed: response.data.frames_processed,
                filename: response.data.filename,
                warning: response.warning,
                message: response.message
            };
        }

        return response;
    }

    // Predict video using a full endpoint URL
    async predictVideoToUrl(fullUrl, file, numFrames = 10) {
        const formData = new FormData();
        formData.append('video', file);
        
        if (numFrames && numFrames !== 10) {
            formData.append('num_frames', numFrames.toString());
        }
        
        const response = await this.requestAbsolute(fullUrl, {
            method: 'POST',
            body: formData,
            headers: {}
        });

        // Transform response to match expected format
        if (response.success && response.data) {
            return {
                success: true,
                prediction: response.data.prediction,
                confidence: response.data.confidence,
                deepfake_probability: response.data.deepfake_percentage,
                real_probability: response.data.real_percentage,
                predicted_class: response.data.predicted_class,
                interpretation: response.data.interpretation,
                certainty: response.data.certainty,
                frames_processed: response.data.frames_processed,
                filename: response.data.filename,
                warning: response.warning,
                message: response.message
            };
        }

        return response;
    }

    // Analyze video with detailed results
    async analyzeVideo(file, numFrames = 10) {
        const formData = new FormData();
        formData.append('video', file);
        
        if (numFrames && numFrames !== 10) {
            formData.append('num_frames', numFrames.toString());
        }

        const response = await this.request('/analyze', {
            method: 'POST',
            body: formData,
            headers: {} // Let browser set Content-Type for FormData
        });

        // Transform response to match expected format
        if (response.success && response.analysis) {
            return {
                success: true,
                analysis: response.analysis,
                message: response.message,
                // Extract key data for compatibility
                prediction: response.analysis.prediction_label?.toLowerCase() || 'unknown',
                confidence: response.analysis.confidence_percentage || 0,
                deepfake_probability: response.analysis.detailed_probabilities?.fake_probability || 0,
                real_probability: response.analysis.detailed_probabilities?.real_probability || 0,
                frames_processed: response.analysis.frames_analyzed || 0,
                assessment: response.analysis.assessment,
                risk_level: response.analysis.risk_level,
                technical_details: response.analysis.technical_details
            };
        }

        return response;
    }

    // Predict single frame (for testing - not optimal for this video model)
    async predictFrame(file) {
        const formData = new FormData();
        formData.append('image', file);

        const response = await this.request('/predict/frame', {
            method: 'POST',
            body: formData,
            headers: {} // Let browser set Content-Type for FormData
        });

        // Transform response to match expected format
        if (response.success && response.data) {
            return {
                success: true,
                prediction: response.data.prediction,
                confidence: response.data.confidence,
                deepfake_probability: response.data.deepfake_percentage,
                real_probability: response.data.real_percentage,
                filename: response.data.filename,
                warning: response.warning,
                message: response.message
            };
        }

        return response;
    }

    // Check deepfake detector health
    async checkHealth() {
        const response = await this.request('/health');
        
        // Transform response for compatibility
        if (response.status) {
            return {
                status: response.status,
                model_loaded: response.model_loaded,
                device: response.device,
                pytorch_version: response.pytorch_version,
                opencv_version: response.opencv_version,
                model_type: response.model_type,
                frame_size: response.frame_size,
                default_frames: response.default_frames,
                healthy: response.status === 'healthy'
            };
        }
        
        return response;
    }

    // Get deepfake detector info
    async getInfo() {
        const response = await this.request('/');
        
        // Transform response for compatibility
        if (response.message) {
            return {
                message: response.message,
                status: response.status,
                model_status: response.model_status,
                device: response.device,
                model_type: response.model_type,
                architecture: response.architecture,
                frame_size: response.frame_size,
                default_frames: response.default_frames,
                classes: response.classes,
                supported_formats: response.supported_formats,
                endpoints: response.endpoints
            };
        }
        
        return response;
    }

    // ===== UTILITY METHODS =====

    // Check if API is available
    async isAvailable() {
        try {
            const health = await this.checkHealth();
            return health?.healthy === true || health?.status === 'healthy';
        } catch (error) {
            console.warn('API availability check failed:', error.message);
            return false;
        }
    }

    // Validate video file
    validateVideoFile(file) {
        const allowedTypes = API_CONFIG?.UPLOAD?.ALLOWED_VIDEO_TYPES || [
            'video/mp4', 
            'video/avi', 
            'video/mov', 
            'video/mkv', 
            'video/webm',
            'video/quicktime'
        ];
        
        const maxSize = API_CONFIG?.DEFAULTS?.DEEPFAKE_DETECTOR?.max_file_size || 100 * 1024 * 1024; // 100MB default

        if (!allowedTypes.includes(file.type)) {
            throw new Error(`Unsupported video format. Supported formats: ${allowedTypes.join(', ')}`);
        }

        if (file.size > maxSize) {
            throw new Error(`File too large. Maximum size: ${this.formatFileSize(maxSize)}`);
        }

        return true;
    }

    // Validate number of frames
    validateNumFrames(numFrames) {
        const minFrames = 1;
        const maxFrames = API_CONFIG?.DEFAULTS?.DEEPFAKE_DETECTOR?.max_frames || 50;
        
        if (numFrames < minFrames || numFrames > maxFrames) {
            throw new Error(`Number of frames must be between ${minFrames} and ${maxFrames}`);
        }
        
        return true;
    }

    // Format file size helper
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Get supported video formats
    getSupportedFormats() {
        return API_CONFIG?.UPLOAD?.ALLOWED_VIDEO_TYPES || [
            'video/mp4', 
            'video/avi', 
            'video/mov', 
            'video/mkv', 
            'video/webm',
            'video/quicktime'
        ];
    }

    // Get default settings
    getDefaultSettings() {
        return {
            defaultFrames: API_CONFIG?.DEFAULTS?.DEEPFAKE_DETECTOR?.default_frames || 10,
            maxFrames: API_CONFIG?.DEFAULTS?.DEEPFAKE_DETECTOR?.max_frames || 50,
            maxFileSize: API_CONFIG?.DEFAULTS?.DEEPFAKE_DETECTOR?.max_file_size || 100 * 1024 * 1024,
            confidenceThreshold: API_CONFIG?.DEFAULTS?.DEEPFAKE_DETECTOR?.confidence_threshold || 0.5,
            supportedFormats: this.getSupportedFormats(),
            architecture: 'ResNeXt50 + LSTM',
            frameSize: '112x112',
            classes: {
                0: 'FAKE (Deepfake/AI-generated)',
                1: 'REAL (Authentic)'
            }
        };
    }

    // Get model information
    async getModelInfo() {
        try {
            const info = await this.getInfo();
            return {
                architecture: info.architecture,
                model_type: info.model_type,
                frame_size: info.frame_size,
                default_frames: info.default_frames,
                classes: info.classes,
                supported_formats: info.supported_formats,
                device: info.device,
                status: info.model_status
            };
        } catch (error) {
            console.warn('Failed to get model info:', error.message);
            return this.getDefaultSettings();
        }
    }

    // Helper method to interpret prediction results
    interpretPrediction(result) {
        if (!result || typeof result.confidence !== 'number') {
            return 'Unable to interpret prediction';
        }

        const prediction = result.prediction?.toLowerCase() || 'unknown';
        const confidence = result.confidence;
        
        let certaintyLevel;
        if (confidence >= 80) {
            certaintyLevel = 'Very confident';
        } else if (confidence >= 60) {
            certaintyLevel = 'Confident';
        } else if (confidence >= 40) {
            certaintyLevel = 'Somewhat confident';
        } else {
            certaintyLevel = 'Not very confident';
        }

        const interpretation = `${certaintyLevel} that this video is ${prediction.toUpperCase()}`;
        
        return {
            interpretation,
            certaintyLevel,
            recommendation: confidence < 60 ? 'Consider uploading higher quality video for better accuracy' : null,
            risk_assessment: prediction === 'deepfake' && confidence > 70 ? 'High risk of manipulation' : 
                           prediction === 'deepfake' && confidence > 50 ? 'Medium risk of manipulation' : 'Low risk'
        };
    }
}

// Create singleton instance
const deepfakeDetectorApiService = new DeepfakeDetectorApiService();

export default deepfakeDetectorApiService;
export { DeepfakeDetectorApiService };