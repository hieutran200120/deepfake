// GenConViT Deepfake Detection API Service (Flask backend)
import { getBaseURL, getEndpoint, API_CONFIG } from '../config/apiConfig.js';

class GenConViTApiService {
    constructor() {
        this.timeout = 120000; // 2 minutes for video analysis
        this.baseURL = null;
    }

    setBaseURL(url) {
        this.baseURL = url;
    }

    getBaseURL() {
        return this.baseURL || getBaseURL('GENCONVIT');
    }

    async request(endpoint, options = {}) {
        const url = `${this.getBaseURL()}${endpoint}`;
        return this._fetch(url, options);
    }

    async requestAbsolute(url, options = {}) {
        return this._fetch(url, options);
    }

    async _fetch(url, options = {}) {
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
                throw new Error(errorData.error || errorData.message || `HTTP error ${response.status}`);
            }

            const text = await response.text();
            try { return JSON.parse(text); } catch (_) { return text; }
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Request timeout - analysis taking too long');
            }
            throw error;
        }
    }

    // ===== Public API =====

    async getInfo() {
        return this.request(getEndpoint('GENCONVIT', 'ROOT'));
    }

    async checkHealth() {
        return this.request(getEndpoint('GENCONVIT', 'HEALTH'));
    }

    async getModelInfo() {
        return this.request(getEndpoint('GENCONVIT', 'MODEL'));
    }

    async analyzeVideo(file, frames = (API_CONFIG?.DEFAULTS?.DEEPFAKE_DETECTOR?.default_frames || 15)) {
        const formData = new FormData();
        formData.append('file', file);
        if (typeof frames === 'number') {
            formData.append('frames', String(frames));
        }

        // Validate basic constraints similar to backend
        const allowedTypes = API_CONFIG.UPLOAD.ALLOWED_VIDEO_TYPES;
        const maxSize = API_CONFIG.DEFAULTS.DEEPFAKE_DETECTOR.max_file_size;
        if (!allowedTypes.includes(file.type)) {
            throw new Error(`Định dạng video không hỗ trợ. Cho phép: ${allowedTypes.join(', ')}`);
        }
        if (file.size > maxSize) {
            throw new Error(`File quá lớn. Tối đa: ${this.formatFileSize(maxSize)}`);
        }

        return this.request(getEndpoint('GENCONVIT', 'ANALYZE'), {
            method: 'POST',
            body: formData,
            headers: {}
        });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

const genConViTApi = new GenConViTApiService();
export default genConViTApi;
export { GenConViTApiService };


