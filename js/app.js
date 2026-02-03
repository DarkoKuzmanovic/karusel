/**
 * Main Application Controller for Karusel GIF Maker
 */

class App {
    constructor() {
        // State
        this.images = []; // Array of {id, file, original, canvas, thumbnail}
        this.carousel = null;
        this.gifGenerator = new GifGenerator();
        this.draggedItem = null;
        
        // DOM Elements
        this.elements = {
            uploadZone: document.getElementById('uploadZone'),
            fileInput: document.getElementById('fileInput'),
            thumbnailsSection: document.getElementById('thumbnailsSection'),
            thumbnailsStrip: document.getElementById('thumbnailsStrip'),
            imageCount: document.getElementById('imageCount'),
            clearAllBtn: document.getElementById('clearAllBtn'),
            previewSection: document.getElementById('previewSection'),
            previewCanvas: document.getElementById('previewCanvas'),
            previewOverlay: document.getElementById('previewOverlay'),
            playPauseBtn: document.getElementById('playPauseBtn'),
            playPauseIcon: document.getElementById('playPauseIcon'),
            restartBtn: document.getElementById('restartBtn'),
            directionButtons: document.getElementById('directionButtons'),
            effectSelect: document.getElementById('effectSelect'),
            durationSlider: document.getElementById('durationSlider'),
            durationValue: document.getElementById('durationValue'),
            transitionSlider: document.getElementById('transitionSlider'),
            transitionValue: document.getElementById('transitionValue'),
            outputWidth: document.getElementById('outputWidth'),
            outputHeight: document.getElementById('outputHeight'),
            bgColorPicker: document.getElementById('bgColorPicker'),
            bgColorText: document.getElementById('bgColorText'),
            fpsSlider: document.getElementById('fpsSlider'),
            fpsValue: document.getElementById('fpsValue'),
            estimateFrames: document.getElementById('estimateFrames'),
            estimateSize: document.getElementById('estimateSize'),
            exportBtn: document.getElementById('exportBtn'),
            progressContainer: document.getElementById('progressContainer'),
            progressFill: document.getElementById('progressFill'),
            progressText: document.getElementById('progressText')
        };

        // Settings
        this.bgColor = '#000000';
        this.fps = 15;

        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        // Initialize carousel
        this.carousel = new Carousel(this.elements.previewCanvas, {
            width: parseInt(this.elements.outputWidth.value),
            height: parseInt(this.elements.outputHeight.value)
        });

        // Bind events
        this.bindUploadEvents();
        this.bindControlEvents();
        this.bindExportEvents();
        this.bindFpsEvents();
    }

    /**
     * Bind upload-related events
     */
    bindUploadEvents() {
        const { uploadZone, fileInput, clearAllBtn } = this.elements;

        // Click to upload
        uploadZone.addEventListener('click', () => fileInput.click());

        // File input change
        fileInput.addEventListener('change', (e) => this.handleFiles(e.target.files));

        // Drag and drop
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('drag-over');
        });

        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('drag-over');
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('drag-over');
            this.handleFiles(e.dataTransfer.files);
        });

        // Clear all
        clearAllBtn.addEventListener('click', () => this.clearAllImages());
    }

    /**
     * Bind control-related events
     */
    bindControlEvents() {
        const {
            playPauseBtn, restartBtn, directionButtons,
            effectSelect, durationSlider, transitionSlider,
            outputWidth, outputHeight, durationValue, transitionValue
        } = this.elements;

        // Play/Pause
        playPauseBtn.addEventListener('click', () => {
            const isPlaying = this.carousel.toggle();
            this.updatePlayPauseButton(isPlaying);
        });

        // Restart
        restartBtn.addEventListener('click', () => {
            this.carousel.restart();
            this.updatePlayPauseButton(true);
        });

        // Direction buttons
        directionButtons.addEventListener('click', (e) => {
            const btn = e.target.closest('.direction-btn');
            if (!btn) return;

            // Update active state
            directionButtons.querySelectorAll('.direction-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update carousel
            this.carousel.updateOptions({ direction: btn.dataset.direction });
        });

        // Effect select
        effectSelect.addEventListener('change', () => {
            this.carousel.updateOptions({ effect: effectSelect.value });
        });

        // Duration slider
        durationSlider.addEventListener('input', () => {
            const value = durationSlider.value;
            durationValue.textContent = value;
            this.carousel.updateOptions({ frameDuration: parseInt(value) });
            this.updateEstimates();
        });

        // Transition slider
        transitionSlider.addEventListener('input', () => {
            const value = transitionSlider.value;
            transitionValue.textContent = value;
            this.carousel.updateOptions({ transitionDuration: parseInt(value) });
            this.updateEstimates();
        });

        // Output size
        const updateSize = Utils.debounce(() => {
            const width = parseInt(outputWidth.value) || 480;
            const height = parseInt(outputHeight.value) || 320;
            this.carousel.updateOptions({ width, height });
            this.reprocessImages();
            this.updateEstimates();
        }, 500);

        outputWidth.addEventListener('input', updateSize);
        outputHeight.addEventListener('input', updateSize);

        // Background color picker
        this.bindColorPickerEvents();
    }

    /**
     * Bind color picker events
     */
    bindColorPickerEvents() {
        const { bgColorPicker, bgColorText } = this.elements;

        // Color picker change
        bgColorPicker.addEventListener('input', () => {
            const color = bgColorPicker.value;
            bgColorText.value = color;
            this.bgColor = color;
            this.reprocessImages();
        });

        // Text input change
        bgColorText.addEventListener('input', () => {
            let color = bgColorText.value;
            // Add # if missing
            if (!color.startsWith('#')) {
                color = '#' + color;
            }
            // Validate hex color
            if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
                bgColorPicker.value = color;
                this.bgColor = color;
                this.reprocessImages();
            }
        });

        bgColorText.addEventListener('blur', () => {
            // Reset to current color on blur if invalid
            bgColorText.value = this.bgColor;
        });
    }

    /**
     * Bind FPS slider events
     */
    bindFpsEvents() {
        const { fpsSlider, fpsValue } = this.elements;

        fpsSlider.addEventListener('input', () => {
            this.fps = parseInt(fpsSlider.value);
            fpsValue.textContent = this.fps;
            this.updateEstimates();
        });
    }

    /**
     * Calculate and update frame/size estimates
     */
    updateEstimates() {
        const { estimateFrames, estimateSize, durationSlider, transitionSlider, outputWidth, outputHeight } = this.elements;
        
        if (this.images.length < 2) {
            estimateFrames.textContent = '0';
            estimateSize.textContent = '~0 KB';
            return;
        }

        const frameDuration = parseInt(durationSlider.value);
        const transitionDuration = parseInt(transitionSlider.value);
        const width = parseInt(outputWidth.value) || 480;
        const height = parseInt(outputHeight.value) || 320;

        // Calculate frame count
        const holdFrames = Math.max(1, Math.round((frameDuration / 1000) * this.fps));
        const transitionFrames = Math.max(1, Math.round((transitionDuration / 1000) * this.fps));
        const framesPerImage = holdFrames + transitionFrames;
        const totalFrames = this.images.length * framesPerImage;

        estimateFrames.textContent = totalFrames;

        // Estimate file size (rough estimate: ~3-5 bytes per pixel per frame for GIF)
        // with LZW compression, typical is around 1-3 bytes/pixel depending on content
        const pixelsPerFrame = width * height;
        const bytesPerPixel = 1.5; // Conservative estimate with compression
        const estimatedBytes = totalFrames * pixelsPerFrame * bytesPerPixel;
        
        if (estimatedBytes < 1024) {
            estimateSize.textContent = `~${Math.round(estimatedBytes)} B`;
        } else if (estimatedBytes < 1024 * 1024) {
            estimateSize.textContent = `~${Math.round(estimatedBytes / 1024)} KB`;
        } else {
            estimateSize.textContent = `~${(estimatedBytes / (1024 * 1024)).toFixed(1)} MB`;
        }
    }

    /**
     * Bind export-related events
     */
    bindExportEvents() {
        const { exportBtn } = this.elements;

        exportBtn.addEventListener('click', () => this.exportGif());
    }

    /**
     * Handle uploaded files
     * @param {FileList} files
     */
    async handleFiles(files) {
        const maxImages = 20;
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];

        for (const file of files) {
            if (this.images.length >= maxImages) {
                alert(`Maximum ${maxImages} images allowed`);
                break;
            }

            if (!validTypes.includes(file.type)) {
                console.warn(`Skipping unsupported file: ${file.name}`);
                continue;
            }

            try {
                await this.addImage(file);
            } catch (error) {
                console.error(`Failed to load image: ${file.name}`, error);
            }
        }

        // Reset file input
        this.elements.fileInput.value = '';
    }

    /**
     * Add a single image
     * @param {File} file
     */
    async addImage(file) {
        const original = await Utils.loadImage(file);
        const width = parseInt(this.elements.outputWidth.value) || 480;
        const height = parseInt(this.elements.outputHeight.value) || 320;
        
        const canvas = Utils.resizeImage(original, width, height, this.bgColor);
        const thumbnail = Utils.createThumbnail(original);

        const imageData = {
            id: Utils.generateId(),
            file,
            original,
            canvas,
            thumbnail
        };

        this.images.push(imageData);
        this.updateUI();
        this.addThumbnail(imageData);
        this.updateEstimates();
    }

    /**
     * Add thumbnail to strip
     * @param {Object} imageData
     */
    addThumbnail(imageData) {
        const { thumbnailsStrip } = this.elements;

        const item = document.createElement('div');
        item.className = 'thumbnail-item';
        item.dataset.id = imageData.id;
        item.draggable = true;

        const img = document.createElement('img');
        img.src = imageData.thumbnail.toDataURL();
        img.alt = 'Thumbnail';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'thumbnail-delete';
        deleteBtn.innerHTML = '×';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeImage(imageData.id);
        });

        const number = document.createElement('span');
        number.className = 'thumbnail-number';
        number.textContent = this.images.length;

        item.appendChild(img);
        item.appendChild(deleteBtn);
        item.appendChild(number);

        // Drag events for reordering
        item.addEventListener('dragstart', (e) => {
            this.draggedItem = item;
            item.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });

        item.addEventListener('dragend', () => {
            item.classList.remove('dragging');
            this.draggedItem = null;
        });

        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (this.draggedItem && this.draggedItem !== item) {
                const rect = item.getBoundingClientRect();
                const midX = rect.left + rect.width / 2;
                if (e.clientX < midX) {
                    thumbnailsStrip.insertBefore(this.draggedItem, item);
                } else {
                    thumbnailsStrip.insertBefore(this.draggedItem, item.nextSibling);
                }
                this.reorderImages();
            }
        });

        thumbnailsStrip.appendChild(item);
    }

    /**
     * Remove an image
     * @param {string} id
     */
    removeImage(id) {
        this.images = this.images.filter(img => img.id !== id);
        
        const item = this.elements.thumbnailsStrip.querySelector(`[data-id="${id}"]`);
        if (item) {
            item.remove();
        }

        this.updateThumbnailNumbers();
        this.updateUI();
    }

    /**
     * Clear all images
     */
    clearAllImages() {
        this.images = [];
        this.elements.thumbnailsStrip.innerHTML = '';
        this.updateUI();
        this.updateEstimates();
    }

    /**
     * Reorder images based on DOM order
     */
    reorderImages() {
        const items = this.elements.thumbnailsStrip.querySelectorAll('.thumbnail-item');
        const orderedIds = Array.from(items).map(item => item.dataset.id);
        
        this.images.sort((a, b) => {
            return orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id);
        });

        this.updateThumbnailNumbers();
        this.updateCarousel();
    }

    /**
     * Update thumbnail numbers
     */
    updateThumbnailNumbers() {
        const items = this.elements.thumbnailsStrip.querySelectorAll('.thumbnail-item');
        items.forEach((item, index) => {
            const number = item.querySelector('.thumbnail-number');
            if (number) {
                number.textContent = index + 1;
            }
        });
    }

    /**
     * Reprocess images with new dimensions
     */
    reprocessImages() {
        const width = parseInt(this.elements.outputWidth.value) || 480;
        const height = parseInt(this.elements.outputHeight.value) || 320;

        this.images.forEach(imageData => {
            imageData.canvas = Utils.resizeImage(imageData.original, width, height, this.bgColor);
        });

        this.updateCarousel();
    }

    /**
     * Update UI based on current state
     */
    updateUI() {
        const hasImages = this.images.length > 0;
        const hasMultiple = this.images.length > 1;

        // Show/hide sections
        this.elements.thumbnailsSection.classList.toggle('visible', hasImages);
        this.elements.previewSection.classList.toggle('visible', hasImages);
        this.elements.previewOverlay.classList.toggle('hidden', hasImages);

        // Update image count
        this.elements.imageCount.textContent = `(${this.images.length})`;

        // Enable/disable export button
        this.elements.exportBtn.disabled = !hasMultiple;

        // Update carousel
        this.updateCarousel();
    }

    /**
     * Update carousel with current images
     */
    updateCarousel() {
        this.carousel.setImages(this.images);
        
        if (this.images.length > 1) {
            this.carousel.play();
            this.updatePlayPauseButton(true);
        }
    }

    /**
     * Update play/pause button icon
     * @param {boolean} isPlaying
     */
    updatePlayPauseButton(isPlaying) {
        this.elements.playPauseIcon.textContent = isPlaying ? '⏸️' : '▶️';
    }

    /**
     * Export GIF
     */
    exportGif() {
        const { progressContainer, progressFill, progressText, exportBtn } = this.elements;

        // Show progress
        progressContainer.classList.add('visible');
        exportBtn.disabled = true;

        // Pause carousel during generation
        this.carousel.pause();
        this.updatePlayPauseButton(false);

        // Generate GIF
        this.gifGenerator.generate(
            this.carousel.getState(),
            this.fps,
            // Progress callback
            (progress) => {
                const percent = Math.round(progress * 100);
                progressFill.style.width = `${percent}%`;
                progressText.textContent = `Generating GIF... ${percent}%`;
            },
            // Complete callback
            (blob) => {
                progressText.textContent = 'Done! Downloading...';
                GifGenerator.download(blob, `karusel-${Date.now()}.gif`);
                
                setTimeout(() => {
                    progressContainer.classList.remove('visible');
                    progressFill.style.width = '0%';
                    exportBtn.disabled = false;
                    this.carousel.play();
                    this.updatePlayPauseButton(true);
                }, 1000);
            },
            // Error callback
            (error) => {
                console.error('GIF generation failed:', error);
                progressText.textContent = 'Error: ' + error.message;
                
                setTimeout(() => {
                    progressContainer.classList.remove('visible');
                    progressFill.style.width = '0%';
                    exportBtn.disabled = false;
                }, 2000);
            }
        );
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
