/**
 * XceptionApi - API client for Deepfake Detection Backend
 * Connects to Python Flask API server for deepfake detection
 */

class XceptionApi {
    constructor(baseURL = 'http://localhost:5000') {
        this.baseURL = baseURL;
        this.endpoints = {
            predict: '/predict',
            predictBase64: '/predict_base64',
            health: '/health',
            info: '/info'
        };
    }

    /**
     * Check API health status
     * @returns {Promise<Object>} Health status response
     */
    async checkHealth() {
        try {
            const response = await fetch(`${this.baseURL}${this.endpoints.health}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Health check failed:', error);
            throw error;
        }
    }

    /**
     * Get model information
     * @returns {Promise<Object>} Model info response
     */
    async getModelInfo() {
        try {
            const response = await fetch(`${this.baseURL}${this.endpoints.info}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to get model info:', error);
            throw error;
        }
    }

    /**
     * Predict deepfake from image file
     * @param {File} imageFile - Image file to analyze
     * @returns {Promise<Object>} Prediction result
     */
    async predictImage(imageFile) {
        try {
            const formData = new FormData();
            formData.append('image', imageFile);

            const response = await fetch(`${this.baseURL}${this.endpoints.predict}`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Image prediction failed:', error);
            throw error;
        }
    }

    /**
     * Predict deepfake from base64 encoded image
     * @param {string} base64Image - Base64 encoded image string
     * @returns {Promise<Object>} Prediction result
     */
    async predictBase64Image(base64Image) {
        try {
            const response = await fetch(`${this.baseURL}${this.endpoints.predictBase64}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: base64Image
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Base64 image prediction failed:', error);
            throw error;
        }
    }

    /**
     * Convert file to base64 string
     * @param {File} file - File to convert
     * @returns {Promise<string>} Base64 string
     */
    async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const base64 = reader.result.split(',')[1]; // Remove data:image/...;base64, prefix
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    /**
     * Test API connection
     * @returns {Promise<boolean>} True if connection successful
     */
    async testConnection() {
        try {
            const health = await this.checkHealth();
            return health.status === 'healthy' && health.model_loaded;
        } catch (error) {
            console.error('Connection test failed:', error);
            return false;
        }
    }

    /**
     * Get prediction with detailed error handling
     * @param {File|string} imageInput - Image file or base64 string
     * @param {boolean} useBase64 - Whether input is base64 string
     * @returns {Promise<Object>} Prediction result with error handling
     */
    async predict(imageInput, useBase64 = false) {
        try {
            // Test connection first
            const isConnected = await this.testConnection();
            if (!isConnected) {
                throw new Error('API server is not available or model not loaded');
            }

            let result;
            if (useBase64) {
                result = await this.predictBase64Image(imageInput);
            } else {
                result = await this.predictImage(imageInput);
            }

            if (!result.success) {
                throw new Error(result.error || 'Prediction failed');
            }

            return {
                success: true,
                data: result.result,
                metadata: {
                    filename: result.filename,
                    timestamp: result.timestamp
                }
            };

        } catch (error) {
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Batch predict multiple images
     * @param {Array<File>} imageFiles - Array of image files
     * @returns {Promise<Array>} Array of prediction results
     */
    async batchPredict(imageFiles) {
        const results = [];
        
        for (let i = 0; i < imageFiles.length; i++) {
            try {
                const result = await this.predict(imageFiles[i]);
                results.push({
                    index: i,
                    filename: imageFiles[i].name,
                    ...result
                });
            } catch (error) {
                results.push({
                    index: i,
                    filename: imageFiles[i].name,
                    success: false,
                    error: error.message
                });
            }
        }

        return results;
    }
}

// Export for use in other modules
export default XceptionApi;

// Export individual functions for direct use
export const {
    checkHealth,
    getModelInfo,
    predictImage,
    predictBase64Image,
    fileToBase64,
    testConnection,
    predict,
    batchPredict
} = XceptionApi.prototype;

