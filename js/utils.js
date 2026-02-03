/**
 * Utility functions for Karusel GIF Maker
 */

const Utils = {
    /**
     * Load an image from a File object
     * @param {File} file - The file to load
     * @returns {Promise<HTMLImageElement>}
     */
    loadImage(file) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                URL.revokeObjectURL(img.src);
                resolve(img);
            };
            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = URL.createObjectURL(file);
        });
    },

    /**
     * Load an image from a data URL
     * @param {string} dataUrl - The data URL
     * @returns {Promise<HTMLImageElement>}
     */
    loadImageFromUrl(dataUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = dataUrl;
        });
    },

    /**
     * Resize image to fit within bounds while maintaining aspect ratio
     * @param {HTMLImageElement} img - Source image
     * @param {number} maxWidth - Maximum width
     * @param {number} maxHeight - Maximum height
     * @param {string} bgColor - Background color (default: '#000000')
     * @returns {HTMLCanvasElement}
     */
    resizeImage(img, maxWidth, maxHeight, bgColor = '#000000') {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        let { width, height } = img;
        
        // Calculate scale to fit
        const scale = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
        
        canvas.width = maxWidth;
        canvas.height = maxHeight;
        
        // Center the image
        const x = (maxWidth - width) / 2;
        const y = (maxHeight - height) / 2;
        
        // Fill background with selected color
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, maxWidth, maxHeight);
        
        // Draw image centered
        ctx.drawImage(img, x, y, width, height);
        
        return canvas;
    },

    /**
     * Create a thumbnail canvas from an image
     * @param {HTMLImageElement} img - Source image
     * @param {number} size - Thumbnail size
     * @returns {HTMLCanvasElement}
     */
    createThumbnail(img, size = 80) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = size;
        canvas.height = size;
        
        // Crop to square and center
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        
        return canvas;
    },

    /**
     * Debounce function
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in ms
     * @returns {Function}
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function
     * @param {Function} func - Function to throttle
     * @param {number} limit - Limit in ms
     * @returns {Function}
     */
    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func(...args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Linear interpolation
     * @param {number} start - Start value
     * @param {number} end - End value
     * @param {number} t - Progress (0-1)
     * @returns {number}
     */
    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    /**
     * Ease in-out function
     * @param {number} t - Progress (0-1)
     * @returns {number}
     */
    easeInOut(t) {
        return t < 0.5 
            ? 2 * t * t 
            : 1 - Math.pow(-2 * t + 2, 2) / 2;
    },

    /**
     * Clamp value between min and max
     * @param {number} value - Value to clamp
     * @param {number} min - Minimum
     * @param {number} max - Maximum
     * @returns {number}
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    /**
     * Generate unique ID
     * @returns {string}
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Format file size
     * @param {number} bytes - Size in bytes
     * @returns {string}
     */
    formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }
};

// Export for use in other modules
window.Utils = Utils;
