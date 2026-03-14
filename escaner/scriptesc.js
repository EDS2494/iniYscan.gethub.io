const codeReader = new ZXing.BrowserMultiFormatReader();
let selectedDeviceId = null;
let cameras = [];
let isScanning = false;
let currentResult = '';
let scanHistory = JSON.parse(localStorage.getItem('scanHistory') || '[]');

const video = document.getElementById('video');
const cameraSelect = document.getElementById('cameraSelect');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const switchBtn = document.getElementById('switchBtn');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const resultCard = document.getElementById('resultCard');
const resultContent = document.getElementById('resultContent');
const resultActions = document.getElementById('resultActions');
const copyBtn = document.getElementById('copyBtn');
const openLink = document.getElementById('openLink');
const historyList = document.getElementById('historyList');
const clearHistory = document.getElementById('clearHistory');
const scanLine = document.getElementById('scanLine');

async function initCameras() {
            try {
                const devices = await codeReader.listVideoInputDevices();
                cameras = devices;
                
                cameraSelect.innerHTML = '';
                
                if (devices.length === 0) {
                    cameraSelect.innerHTML = '<option value="">No se encontraron cámaras</option>';
                    return;
                }

                devices.forEach((device, index) => {
                    const option = document.createElement('option');
                    option.value = device.deviceId;
                    
                    // Try to identify camera type
                    let label = device.label || `Cámara ${index + 1}`;
                    if (label.toLowerCase().includes('back') || label.toLowerCase().includes('trasera')) {
                        label = `Trasera: ${label}`;
                    } else if (label.toLowerCase().includes('front') || label.toLowerCase().includes('frontal')) {
                        label = `Frontal: ${label}`;
                    }
                    
                    option.textContent = label;
                    cameraSelect.appendChild(option);
                });

                // Auto-select back camera on mobile if available
                const backCamera = devices.find(d => 
                    d.label.toLowerCase().includes('back') || 
                    d.label.toLowerCase().includes('trasera') ||
                    d.label.toLowerCase().includes('environment')
                );
                
                if (backCamera) {
                    cameraSelect.value = backCamera.deviceId;
                    selectedDeviceId = backCamera.deviceId;
                } else {
                    selectedDeviceId = devices[0].deviceId;
                }

                if (devices.length > 1) {
                    switchBtn.style.display = 'inline-flex';
                }

            } catch (err) {
                console.error('Error al obtener cámaras:', err);
                cameraSelect.innerHTML = '<option value="">Error al acceder a las cámaras</option>';
                updateStatus('Error: ' + err.message, false);
            }
}

        // Update status display
        function updateStatus(text, active) {
            statusText.textContent = text;
            if (active) {
                statusDot.classList.add('active');
            } else {
                statusDot.classList.remove('active');
            }
        }

        // Start scanning
        async function startScanning() {
            if (!selectedDeviceId) {
                updateStatus('Selecciona una cámara primero', false);
                return;
            }

            try {
                isScanning = true;
                startBtn.style.display = 'none';
                stopBtn.style.display = 'inline-flex';
                scanLine.style.display = 'block';
                updateStatus('Escaneando...', true);

                await codeReader.decodeFromVideoDevice(
                    selectedDeviceId,
                    video,
                    (result, err) => {
                        if (result) {
                            handleResult(result.getText());
                        }
                        if (err && !(err instanceof ZXing.NotFoundException)) {
                            console.error('Error de escaneo:', err);
                        }
                    }
                );

            } catch (err) {
                console.error('Error al iniciar escáner:', err);
                updateStatus('Error: ' + err.message, false);
                stopScanning();
            }
        }

        // Stop scanning
        function stopScanning() {
            codeReader.reset();
            isScanning = false;
            startBtn.style.display = 'inline-flex';
            stopBtn.style.display = 'none';
            scanLine.style.display = 'none';
            updateStatus('Cámara inactiva', false);
        }

        // Handle scan result
        function handleResult(text) {
            currentResult = text;
            
            // Update result display
            resultContent.innerHTML = `<p style="word-break: break-all; color: var(--fg);">${escapeHtml(text)}</p>`;
            resultCard.classList.add('success');
            resultActions.style.display = 'flex';
            
            // Check if it's a URL
            if (isValidUrl(text)) {
                openLink.style.display = 'inline-flex';
                openLink.href = text;
            } else {
                openLink.style.display = 'none';
            }

            // Add to history
            addToHistory(text);

            // Vibrate on mobile
            if (navigator.vibrate) {
                navigator.vibrate(100);
            }

            // Visual feedback
            setTimeout(() => {
                resultCard.classList.remove('success');
            }, 2000);
        }

        // Check if text is valid URL
        function isValidUrl(text) {
            try {
                new URL(text);
                return true;
            } catch {
                return text.startsWith('http://') || text.startsWith('https://') || text.startsWith('www.');
            }
        }

        // Escape HTML
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        // Add to history
        function addToHistory(text) {
            const timestamp = new Date().toLocaleString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
                day: '2-digit',
                month: '2-digit'
            });

            // Remove duplicate
            scanHistory = scanHistory.filter(item => item.text !== text);
            
            // Add to beginning
            scanHistory.unshift({ text, timestamp });
            
            // Limit to 20 items
            scanHistory = scanHistory.slice(0, 20);
            
            // Save to localStorage
            localStorage.setItem('scanHistory', JSON.stringify(scanHistory));
            
            // Update display
            renderHistory();
        }

        // Render history
        function renderHistory() {
            if (scanHistory.length === 0) {
                historyList.innerHTML = '<p class="text-sm" style="color: var(--muted);">Sin escaneos recientes</p>';
                return;
            }

            historyList.innerHTML = scanHistory.map((item, index) => `
                <div class="history-item" data-index="${index}" tabindex="0" role="button" aria-label="Copiar resultado del historial">
                    <div class="flex justify-between items-start gap-2">
                        <p class="mono text-sm truncate flex-1" style="word-break: break-all;">${escapeHtml(item.text)}</p>
                        <span class="text-xs whitespace-nowrap" style="color: var(--muted);">${item.timestamp}</span>
                    </div>
                </div>
            `).join('');

            // Add click handlers
            historyList.querySelectorAll('.history-item').forEach(item => {
                item.addEventListener('click', () => {
                    const index = parseInt(item.dataset.index);
                    copyToClipboard(scanHistory[index].text);
                });
                item.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        const index = parseInt(item.dataset.index);
                        copyToClipboard(scanHistory[index].text);
                    }
                });
            });
        }

        // Copy to clipboard
        async function copyToClipboard(text) {
            try {
                await navigator.clipboard.writeText(text);
                
                // Visual feedback
                const originalText = copyBtn.innerHTML;
                copyBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Copiado
                `;
                setTimeout(() => {
                    copyBtn.innerHTML = originalText;
                }, 2000);
            } catch (err) {
                console.error('Error al copiar:', err);
            }
        }

        // Switch camera
        function switchCamera() {
            const currentIndex = cameras.findIndex(c => c.deviceId === selectedDeviceId);
            const nextIndex = (currentIndex + 1) % cameras.length;
            selectedDeviceId = cameras[nextIndex].deviceId;
            cameraSelect.value = selectedDeviceId;
            
            if (isScanning) {
                stopScanning();
                startScanning();
            }
        }

        // Event Listeners
        startBtn.addEventListener('click', startScanning);
        stopBtn.addEventListener('click', stopScanning);
        switchBtn.addEventListener('click', switchCamera);

        cameraSelect.addEventListener('change', (e) => {
            selectedDeviceId = e.target.value;
            if (isScanning) {
                stopScanning();
                startScanning();
            }
        });

        copyBtn.addEventListener('click', () => {
            if (currentResult) {
                copyToClipboard(currentResult);
            }
        });

        clearHistory.addEventListener('click', () => {
            scanHistory = [];
            localStorage.removeItem('scanHistory');
            renderHistory();
        });

        // Initialize
        initCameras();
        renderHistory();

        // Cleanup on page unload
        window.addEventListener('beforeunload', stopScanning);