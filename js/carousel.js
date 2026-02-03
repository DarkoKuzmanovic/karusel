/**
 * Carousel Preview Engine for Karusel GIF Maker
 * Handles canvas-based animation preview with various effects
 */

class Carousel {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.images = [];
        this.currentIndex = 0;
        this.nextIndex = 1;
        this.isPlaying = false;
        this.animationFrame = null;
        this.transitionProgress = 0;
        this.isTransitioning = false;
        this.lastFrameTime = 0;
        this.frameHoldTime = 0;
        
        // Default options
        this.options = {
            direction: 'right-left',
            effect: 'slide',
            frameDuration: 500,
            transitionDuration: 300,
            width: 480,
            height: 320,
            ...options
        };
        
        this.resizeCanvas();
    }

    /**
     * Resize the canvas
     */
    resizeCanvas() {
        const container = this.canvas.parentElement;
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight || (containerWidth * 2 / 3);
        
        // Set display size
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        
        // Set actual size for rendering
        this.canvas.width = this.options.width;
        this.canvas.height = this.options.height;
    }

    /**
     * Set images for the carousel
     * @param {Array<{canvas: HTMLCanvasElement, original: HTMLImageElement}>} images
     */
    setImages(images) {
        this.images = images;
        this.currentIndex = 0;
        this.nextIndex = images.length > 1 ? 1 : 0;
        this.transitionProgress = 0;
        this.isTransitioning = false;
        this.frameHoldTime = 0;
        
        if (images.length > 0) {
            this.render();
        }
    }

    /**
     * Update options
     * @param {Object} options
     */
    updateOptions(options) {
        this.options = { ...this.options, ...options };
        if (options.width || options.height) {
            this.resizeCanvas();
            // Re-render with new size if we have images
            if (this.images.length > 0) {
                this.render();
            }
        }
    }

    /**
     * Start playing the animation
     */
    play() {
        if (this.images.length < 2) return;
        
        this.isPlaying = true;
        this.lastFrameTime = performance.now();
        this.animate();
    }

    /**
     * Pause the animation
     */
    pause() {
        this.isPlaying = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }

    /**
     * Toggle play/pause
     * @returns {boolean} New playing state
     */
    toggle() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
        return this.isPlaying;
    }

    /**
     * Restart animation from beginning
     */
    restart() {
        this.pause();
        this.currentIndex = 0;
        this.nextIndex = this.images.length > 1 ? 1 : 0;
        this.transitionProgress = 0;
        this.isTransitioning = false;
        this.frameHoldTime = 0;
        this.render();
        this.play();
    }

    /**
     * Main animation loop
     */
    animate() {
        if (!this.isPlaying) return;
        
        const now = performance.now();
        const deltaTime = now - this.lastFrameTime;
        this.lastFrameTime = now;
        
        if (this.isTransitioning) {
            // Update transition progress
            this.transitionProgress += deltaTime / this.options.transitionDuration;
            
            if (this.transitionProgress >= 1) {
                // Transition complete
                this.transitionProgress = 0;
                this.isTransitioning = false;
                this.currentIndex = this.nextIndex;
                this.nextIndex = (this.currentIndex + 1) % this.images.length;
                this.frameHoldTime = 0;
            }
        } else {
            // Hold current frame
            this.frameHoldTime += deltaTime;
            
            if (this.frameHoldTime >= this.options.frameDuration) {
                // Start transition to next frame
                this.isTransitioning = true;
                this.transitionProgress = 0;
            }
        }
        
        this.render();
        this.animationFrame = requestAnimationFrame(() => this.animate());
    }

    /**
     * Render the current frame
     */
    render() {
        const { ctx, canvas } = this;
        const { width, height } = canvas;
        
        // Clear canvas
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);
        
        if (this.images.length === 0) return;
        
        const currentImage = this.images[this.currentIndex];
        const nextImage = this.images[this.nextIndex];
        
        if (!currentImage) return;
        
        if (this.isTransitioning && nextImage && this.images.length > 1) {
            this.renderTransition(currentImage, nextImage);
        } else {
            this.drawImage(currentImage.canvas, 0, 0);
        }
    }

    /**
     * Render transition between two images
     * @param {Object} current - Current image object
     * @param {Object} next - Next image object
     */
    renderTransition(current, next) {
        const { effect, direction } = this.options;
        const progress = Utils.easeInOut(this.transitionProgress);
        
        switch (effect) {
            case 'slide':
                this.renderSlideTransition(current, next, progress, direction);
                break;
            case 'fade':
                this.renderFadeTransition(current, next, progress);
                break;
            case 'zoom':
                this.renderZoomTransition(current, next, progress);
                break;
            case 'push':
                this.renderPushTransition(current, next, progress, direction);
                break;
            case 'none':
            default:
                this.drawImage(progress < 0.5 ? current.canvas : next.canvas, 0, 0);
                break;
        }
    }

    /**
     * Slide transition effect
     */
    renderSlideTransition(current, next, progress, direction) {
        const { width, height } = this.canvas;
        
        let currentX = 0, currentY = 0;
        let nextX = 0, nextY = 0;
        
        switch (direction) {
            case 'left-right':
                currentX = progress * width;
                nextX = -width + progress * width;
                break;
            case 'right-left':
                currentX = -progress * width;
                nextX = width - progress * width;
                break;
            case 'top-bottom':
                currentY = progress * height;
                nextY = -height + progress * height;
                break;
            case 'bottom-top':
                currentY = -progress * height;
                nextY = height - progress * height;
                break;
            case 'diagonal-tl':
                currentX = progress * width;
                currentY = progress * height;
                nextX = -width + progress * width;
                nextY = -height + progress * height;
                break;
            case 'diagonal-tr':
                currentX = -progress * width;
                currentY = progress * height;
                nextX = width - progress * width;
                nextY = -height + progress * height;
                break;
        }
        
        this.drawImage(current.canvas, currentX, currentY);
        this.drawImage(next.canvas, nextX, nextY);
    }

    /**
     * Fade transition effect
     */
    renderFadeTransition(current, next, progress) {
        this.ctx.globalAlpha = 1;
        this.drawImage(current.canvas, 0, 0);
        this.ctx.globalAlpha = progress;
        this.drawImage(next.canvas, 0, 0);
        this.ctx.globalAlpha = 1;
    }

    /**
     * Zoom transition effect
     */
    renderZoomTransition(current, next, progress) {
        const { width, height } = this.canvas;
        
        // Current image zooms in and fades out
        const currentScale = 1 + progress * 0.3;
        const currentAlpha = 1 - progress;
        
        this.ctx.save();
        this.ctx.globalAlpha = currentAlpha;
        this.ctx.translate(width / 2, height / 2);
        this.ctx.scale(currentScale, currentScale);
        this.ctx.translate(-width / 2, -height / 2);
        this.drawImage(current.canvas, 0, 0);
        this.ctx.restore();
        
        // Next image zooms in from smaller
        const nextScale = 0.7 + progress * 0.3;
        const nextAlpha = progress;
        
        this.ctx.save();
        this.ctx.globalAlpha = nextAlpha;
        this.ctx.translate(width / 2, height / 2);
        this.ctx.scale(nextScale, nextScale);
        this.ctx.translate(-width / 2, -height / 2);
        this.drawImage(next.canvas, 0, 0);
        this.ctx.restore();
    }

    /**
     * Push transition effect (current pushed out by next)
     */
    renderPushTransition(current, next, progress, direction) {
        const { width, height } = this.canvas;
        
        let currentX = 0, currentY = 0;
        let nextX = 0, nextY = 0;
        
        switch (direction) {
            case 'left-right':
                currentX = progress * width;
                nextX = -width + progress * width;
                break;
            case 'right-left':
                currentX = -progress * width;
                nextX = width - progress * width;
                break;
            case 'top-bottom':
                currentY = progress * height;
                nextY = -height + progress * height;
                break;
            case 'bottom-top':
                currentY = -progress * height;
                nextY = height - progress * height;
                break;
            case 'diagonal-tl':
                currentX = progress * width;
                currentY = progress * height;
                nextX = -width + progress * width;
                nextY = -height + progress * height;
                break;
            case 'diagonal-tr':
                currentX = -progress * width;
                currentY = progress * height;
                nextX = width - progress * width;
                nextY = -height + progress * height;
                break;
        }
        
        // Scale current image as it exits
        const currentScale = 1 - progress * 0.1;
        
        this.ctx.save();
        this.ctx.translate(width / 2, height / 2);
        this.ctx.scale(currentScale, currentScale);
        this.ctx.translate(-width / 2, -height / 2);
        this.drawImage(current.canvas, currentX / currentScale, currentY / currentScale);
        this.ctx.restore();
        
        this.drawImage(next.canvas, nextX, nextY);
    }

    /**
     * Draw an image to the canvas
     * @param {HTMLCanvasElement} img - Image canvas to draw
     * @param {number} x - X position
     * @param {number} y - Y position
     */
    drawImage(img, x, y) {
        if (!img) return;
        this.ctx.drawImage(img, x, y, this.canvas.width, this.canvas.height);
    }

    /**
     * Get current state for GIF generation
     * @returns {Object}
     */
    getState() {
        return {
            images: this.images,
            options: this.options
        };
    }
}

// Export for use in other modules
window.Carousel = Carousel;
