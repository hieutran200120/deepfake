// AI Image Detector API Service
import { getBaseURL, getEndpoint, API_CONFIG } from '../config/apiConfig.js';

class AiDetectorApiService {
    constructor() {
        this.timeout = 30000; // 30 seconds timeout for image processing
    }

    // Set base URL
    setBaseURL(url) {
        this.baseURL = url;
    }

    // Get base URL
    getBaseURL() {
        return this.baseURL || getBaseURL('AI_DETECTOR');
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
                throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
            }

            // Try JSON, fallback to text
            const text = await response.text();
            try { return JSON.parse(text); } catch (_) { return text; }
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Request timeout');
            }
            throw error;
        }
    }

    // Convert file to base64
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = error => reject(error);
        });
    }

    // ===== AI IMAGE DETECTOR API =====

    // Predict if image is AI-generated or real
    async predictImage(file) {
        const formData = new FormData();
        formData.append('file', file);

        return this.request(getEndpoint('AI_DETECTOR', 'PREDICT'), {
            method: 'POST',
            body: formData,
            headers: {} // Let browser set Content-Type for FormData
        });
    }

    // Check AI detector health
    async checkHealth() {
        return this.request(getEndpoint('AI_DETECTOR', 'HEALTH'));
    }

    // Get AI detector info
    async getInfo() {
        return this.request(getEndpoint('AI_DETECTOR', 'ROOT'));
    }

    // ===== UTILITY METHODS =====

    // Check if API is available
    async isAvailable() {
        try {
            const health = await this.checkHealth();
            return health !== null;
        } catch (error) {
            return false;
        }
    }

    // Validate image file
    validateImageFile(file) {
        const allowedTypes = API_CONFIG.UPLOAD.ALLOWED_IMAGE_TYPES;
        const maxSize = API_CONFIG.DEFAULTS.AI_DETECTOR.max_file_size;

        if (!allowedTypes.includes(file.type)) {
            throw new Error(`Unsupported image format. Supported formats: ${allowedTypes.join(', ')}`);
        }

        if (file.size > maxSize) {
            throw new Error(`File too large. Maximum size: ${this.formatFileSize(maxSize)}`);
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
}

// Create singleton instance
const aiDetectorApiService = new AiDetectorApiService();

export default aiDetectorApiService;
export { AiDetectorApiService };
