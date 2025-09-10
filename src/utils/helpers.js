// Utility helper functions
import { FILE_TYPES, MAX_FILE_SIZE } from './constants';

// File validation helpers
export const validateFile = (file, type = 'image') => {
    if (!file) return { valid: false, error: 'No file selected' };
    
    const maxSize = type === 'image' ? MAX_FILE_SIZE.IMAGE : MAX_FILE_SIZE.VIDEO;
    const allowedTypes = type === 'image' ? FILE_TYPES.IMAGE : FILE_TYPES.VIDEO;
    
    if (file.size > maxSize) {
        return { 
            valid: false, 
            error: `File size must be less than ${Math.round(maxSize / (1024 * 1024))}MB` 
        };
    }
    
    if (!allowedTypes.includes(file.type)) {
        return { 
            valid: false, 
            error: `File type not supported. Please use: ${allowedTypes.join(', ')}` 
        };
    }
    
    return { valid: true, error: null };
};

// Image processing helpers
export const resizeImage = (file, maxWidth = 512, maxHeight = 512) => {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            let { width, height } = img;
            
            if (width > maxWidth || height > maxHeight) {
                const ratio = Math.min(maxWidth / width, maxHeight / height);
                width *= ratio;
                height *= ratio;
            }
            
            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);
            
            canvas.toBlob(resolve, 'image/jpeg', 0.9);
        };
        
        img.src = URL.createObjectURL(file);
    });
};

// Convert file to base64
export const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
};

// Generate random seed
export const generateRandomSeed = () => {
    return Math.floor(Math.random() * 2147483647);
};

// Format file size
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Debounce function
export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Throttle function
export const throttle = (func, limit) => {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// Clean up blob URLs
export const cleanupBlobURLs = (urls) => {
    urls.forEach(url => {
        if (url && url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
        }
    });
};

// Copy to clipboard
export const copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('Failed to copy: ', err);
        return false;
    }
};
