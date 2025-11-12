class BackgroundRemover {
    constructor() {
        this.originalImage = null;
        this.processedImage = null;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const processBtn = document.getElementById('processBtn');
        const downloadBtn = document.getElementById('downloadBtn');

        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0]);
            }
        });

        processBtn.addEventListener('click', () => this.processImage());
        downloadBtn.addEventListener('click', () => this.downloadImage());
    }

    handleFileSelect(file) {
        if (!file.type.match('image.*')) {
            this.showError('Please select a valid image file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.originalImage = e.target.result;
            this.displayOriginalImage();
            document.getElementById('processBtn').disabled = false;
            document.getElementById('downloadBtn').disabled = true;
            this.hideError();
        };
        reader.readAsDataURL(file);
    }

    displayOriginalImage() {
        const preview = document.getElementById('originalPreview');
        preview.innerHTML = `<img src="${this.originalImage}" alt="Original">`;
    }

    async processImage() {
        if (!this.originalImage) return;

        this.showLoading();
        this.hideError();
        document.getElementById('processBtn').disabled = true;

        try {
            const response = await fetch('/api/remove-bg', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: this.originalImage
                })
            });

            const data = await response.json();

            if (data.success) {
                this.processedImage = data.image;
                this.displayProcessedImage();
                document.getElementById('downloadBtn').disabled = false;
            } else {
                throw new Error(data.message || 'Failed to process image');
            }
        } catch (error) {
            this.showError(`Error: ${error.message}`);
        } finally {
            this.hideLoading();
            document.getElementById('processBtn').disabled = false;
        }
    }

    displayProcessedImage() {
        const preview = document.getElementById('resultPreview');
        preview.innerHTML = `<img src="${this.processedImage}" alt="Background Removed">`;
    }

    downloadImage() {
        if (!this.processedImage) return;

        const link = document.createElement('a');
        link.href = this.processedImage;
        link.download = 'background-removed.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    showLoading() {
        document.getElementById('loading').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading').classList.add('hidden');
    }

    showError(message) {
        const errorDiv = document.getElementById('error');
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
    }

    hideError() {
        document.getElementById('error').classList.add('hidden');
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new BackgroundRemover();
});