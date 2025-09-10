// Unified API Service - Combines both AI Detector and Deepfake Detector APIs
import aiDetectorApiService from './aiDetectorApi.js';
import deepfakeDetectorApiService from './deepfakeDetectorApi.js';

class UnifiedApiService {
    constructor() {
        this.aiDetector = aiDetectorApiService;
        this.deepfakeDetector = deepfakeDetectorApiService;
    }

    // ===== AI IMAGE DETECTOR METHODS =====

    // Predict if image is AI-generated or real
    async predictImage(file) {
        return this.aiDetector.predictImage(file);
    }

    // Check AI detector health
    async checkAiDetectorHealth() {
        return this.aiDetector.checkHealth();
    }

    // Get AI detector info
    async getAiDetectorInfo() {
        return this.aiDetector.getInfo();
    }

    // Validate image file
    validateImageFile(file) {
        return this.aiDetector.validateImageFile(file);
    }

    // ===== DEEPFAKE VIDEO DETECTOR METHODS =====

    // Predict if video is deepfake or real
    async predictVideo(file, numFrames = 10) {
        return this.deepfakeDetector.predictVideo(file, numFrames);
    }

    // Analyze video with detailed results
    async analyzeVideo(file) {
        return this.deepfakeDetector.analyzeVideo(file);
    }

    // Predict single frame (for testing)
    async predictFrame(file) {
        return this.deepfakeDetector.predictFrame(file);
    }

    // Check deepfake detector health
    async checkDeepfakeDetectorHealth() {
        return this.deepfakeDetector.checkHealth();
    }

    // Get deepfake detector info
    async getDeepfakeDetectorInfo() {
        return this.deepfakeDetector.getInfo();
    }

    // Validate video file
    validateVideoFile(file) {
        return this.deepfakeDetector.validateVideoFile(file);
    }

    // ===== UNIFIED UTILITY METHODS =====

    // Check if both APIs are available
    async checkHealth() {
        try {
            const [aiDetectorHealth, deepfakeDetectorHealth] = await Promise.allSettled([
                this.aiDetector.checkHealth(),
                this.deepfakeDetector.checkHealth()
            ]);

            return {
                aiDetector: aiDetectorHealth.status === 'fulfilled',
                deepfakeDetector: deepfakeDetectorHealth.status === 'fulfilled',
                aiDetectorError: aiDetectorHealth.status === 'rejected' ? aiDetectorHealth.reason.message : null,
                deepfakeDetectorError: deepfakeDetectorHealth.status === 'rejected' ? deepfakeDetectorHealth.reason.message : null
            };
        } catch (error) {
            return {
                aiDetector: false,
                deepfakeDetector: false,
                error: error.message
            };
        }
    }

    // Get API info for both services
    async getApiInfo() {
        try {
            const [aiDetectorInfo, deepfakeDetectorInfo] = await Promise.allSettled([
                this.aiDetector.getInfo(),
                this.deepfakeDetector.getInfo()
            ]);

            return {
                aiDetector: {
                    available: aiDetectorInfo.status === 'fulfilled',
                    info: aiDetectorInfo.status === 'fulfilled' ? aiDetectorInfo.value : null,
                    error: aiDetectorInfo.status === 'rejected' ? aiDetectorInfo.reason.message : null
                },
                deepfakeDetector: {
                    available: deepfakeDetectorInfo.status === 'fulfilled',
                    info: deepfakeDetectorInfo.status === 'fulfilled' ? deepfakeDetectorInfo.value : null,
                    error: deepfakeDetectorInfo.status === 'rejected' ? deepfakeDetectorInfo.reason.message : null
                }
            };
        } catch (error) {
            return {
                aiDetector: { available: false, error: error.message },
                deepfakeDetector: { available: false, error: error.message }
            };
        }
    }

    // Get supported formats for both services
    getSupportedFormats() {
        return {
            images: this.aiDetector.getSupportedFormats ? this.aiDetector.getSupportedFormats() : ['image/jpeg', 'image/png', 'image/webp'],
            videos: this.deepfakeDetector.getSupportedFormats()
        };
    }

    // Get default settings for both services
    getDefaultSettings() {
        return {
            aiDetector: {
                maxFileSize: 10 * 1024 * 1024, // 10MB
                confidenceThreshold: 0.7
            },
            deepfakeDetector: this.deepfakeDetector.getDefaultSettings()
        };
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
const apiService = new UnifiedApiService();

export default apiService;
export { UnifiedApiService };
