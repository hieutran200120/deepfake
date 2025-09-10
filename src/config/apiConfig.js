// API Configuration
export const API_CONFIG = {
    // Base URLs for different environments
    BASE_URLS: {
        development: {
            AI_DETECTOR: 'http://localhost:7860',
            DEEPFAKE_DETECTOR: 'http://localhost:6000',
            GENCONVIT: 'http://localhost:4000'
        },
        production: {
            AI_DETECTOR: 'https://your-production-api.com',
            DEEPFAKE_DETECTOR: 'https://your-deepfake-api.com',
            GENCONVIT: 'https://your-genconvit-api.com'
        },
        staging: {
            AI_DETECTOR: 'https://your-staging-api.com',
            DEEPFAKE_DETECTOR: 'https://your-staging-deepfake-api.com',
            GENCONVIT: 'https://your-staging-genconvit-api.com'
        }
    },

    // Default timeout settings
    TIMEOUT: {
        short: 10000,    // 10 seconds
        medium: 30000,   // 30 seconds
        long: 60000      // 60 seconds
    },

    // API Endpoints
    ENDPOINTS: {
        // AI Image Detector endpoints
        AI_DETECTOR: {
            PREDICT: '/predict',
            HEALTH: '/health',
            ROOT: '/'
        },

        // Deepfake Video Detector endpoints
        DEEPFAKE_DETECTOR: {
            PREDICT_VIDEO: '/predict/video',
            PREDICT_FRAME: '/predict/frame',
            ANALYZE: '/analyze',
            HEALTH: '/health',
            ROOT: '/'
        },

        // GenConViT Deepfake Detection endpoints (Flask backend)
        GENCONVIT: {
            ROOT: '/',
            HEALTH: '/health',
            MODEL: '/model',
            ANALYZE: '/analyze'
        },

        // Utility endpoints
        UTILITY: {
            HEALTH: '/health',
            INFO: '/info'
        }
    },

    // Default parameters for different operations
    DEFAULTS: {
        AI_DETECTOR: {
            confidence_threshold: 0.7,
            max_file_size: 10 * 1024 * 1024 // 10MB
        },
        DEEPFAKE_DETECTOR: {
            confidence_threshold: 0.6,
            max_file_size: 100 * 1024 * 1024, // 100MB for videos
            default_frames: 10,
            max_frames: 50
        }
    },

    // File upload settings
    UPLOAD: {
        MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB for videos
        ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
        ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/avi', 'video/mov', 'video/mkv', 'video/webm'],
        ALLOWED_AUDIO_TYPES: ['audio/mp3', 'audio/wav', 'audio/ogg']
    },

    // Error messages
    ERROR_MESSAGES: {
        NETWORK_ERROR: 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.',
        TIMEOUT_ERROR: 'Yêu cầu bị timeout. Vui lòng thử lại.',
        FILE_TOO_LARGE: 'File quá lớn. Kích thước tối đa là 100MB.',
        INVALID_FILE_TYPE: 'Định dạng file không được hỗ trợ.',
        API_ERROR: 'Lỗi API. Vui lòng thử lại sau.',
        PROCESSING_ERROR: 'Lỗi xử lý. Vui lòng kiểm tra file và thử lại.',
        MODEL_NOT_LOADED: 'Model chưa được tải. Vui lòng thử lại sau.',
        DETECTION_FAILED: 'Không thể phân tích file. Vui lòng thử lại.',
        VIDEO_PROCESSING_ERROR: 'Lỗi xử lý video. Vui lòng kiểm tra định dạng và thử lại.',
        DEEPFAKE_DETECTION_FAILED: 'Không thể phân tích video deepfake. Vui lòng thử lại.'
    }
};

// Environment detection
export const getEnvironment = () => {
    if (process.env.NODE_ENV === 'production') {
        return 'production';
    } else if (process.env.NODE_ENV === 'staging') {
        return 'staging';
    }
    return 'development';
};

// Get base URL for current environment and API type
export const getBaseURL = (apiType = 'AI_DETECTOR') => {
    const env = getEnvironment();
    return API_CONFIG.BASE_URLS[env][apiType];
};

// Get endpoint URL
export const getEndpoint = (category, endpoint) => {
    return API_CONFIG.ENDPOINTS[category][endpoint];
};

// Get full URL for endpoint
export const getFullURL = (category, endpoint, apiType = 'AI_DETECTOR') => {
    return `${getBaseURL(apiType)}${getEndpoint(category, endpoint)}`;
};

// Validate file type
export const validateFileType = (file) => {
    const allowedTypes = [
        ...API_CONFIG.UPLOAD.ALLOWED_IMAGE_TYPES,
        ...API_CONFIG.UPLOAD.ALLOWED_VIDEO_TYPES,
        ...API_CONFIG.UPLOAD.ALLOWED_AUDIO_TYPES
    ];
    
    return allowedTypes.includes(file.type);
};

// Validate file size
export const validateFileSize = (file) => {
    return file.size <= API_CONFIG.UPLOAD.MAX_FILE_SIZE;
};

// Get file type category
export const getFileTypeCategory = (file) => {
    if (API_CONFIG.UPLOAD.ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return 'image';
    } else if (API_CONFIG.UPLOAD.ALLOWED_VIDEO_TYPES.includes(file.type)) {
        return 'video';
    } else if (API_CONFIG.UPLOAD.ALLOWED_AUDIO_TYPES.includes(file.type)) {
        return 'audio';
    }
    return 'unknown';
};

// Format file size
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Retry configuration
export const RETRY_CONFIG = {
    maxRetries: 3,
    retryDelay: 1000, // 1 second
    backoffMultiplier: 2
};

// Create retry function
export const withRetry = async (fn, retries = RETRY_CONFIG.maxRetries) => {
    try {
        return await fn();
    } catch (error) {
        if (retries > 0) {
            await new Promise(resolve => 
                setTimeout(resolve, RETRY_CONFIG.retryDelay)
            );
            return withRetry(fn, retries - 1);
        }
        throw error;
    }
};
