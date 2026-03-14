const materiaPrima = [
    { id: 1, name: 'Celda Solar Monocristalina', code: 'CSM-450-A1', qty: 250, min: 50, location: 'Almacen A-1', type: 'celda' },
    { id: 2, name: 'Vidrio Templado 3.2mm', code: 'VT-32-B2', qty: 180, min: 30, location: 'Almacen A-2', type: 'vidrio' },
    { id: 3, name: 'Pelicula EVA', code: 'EVA-500-C3', qty: 45, min: 40, location: 'Almacen B-1', type: 'pelicula' },
    { id: 4, name: 'Marco de Aluminio', code: 'MA-60-D4', qty: 320, min: 60, location: 'Almacen B-2', type: 'marco' },
    { id: 5, name: 'Caja de Conexion', code: 'CJ-100-E5', qty: 15, min: 25, location: 'Almacen C-1', type: 'componente' },
    { id: 6, name: 'Cable PV 4mm', code: 'PV4-500-F6', qty: 500, min: 100, location: 'Almacen C-2', type: 'cable' },
];

const modulos = [
    { id: 1, name: 'Panel Solar 450W', code: 'PS-450-M1', power: '450W', cells: 72, qty: 85, status: 'disponible' },
    { id: 2, name: 'Panel Solar 550W', code: 'PS-550-M2', power: '550W', cells: 144, qty: 120, status: 'disponible' },
    { id: 3, name: 'Panel Bifacial 500W', code: 'PB-500-M3', power: '500W', cells: 72, qty: 45, status: 'disponible' },
    { id: 4, name: 'Panel Industrial 600W', code: 'PI-600-M4', power: '600W', cells: 144, qty: 0, status: 'agotado' },
    { id: 5, name: 'Panel Residencial 350W', code: 'PR-350-M5', power: '350W', cells: 60, qty: 200, status: 'disponible' },
    { id: 6, name: 'Panel Compacto 200W', code: 'PC-200-M6', power: '200W', cells: 36, qty: 12, status: 'bajo' },
];

const movimientos = [
    { id: 'MOV-001', product: 'Celda Solar Monocristalina', type: 'entrada', qty: 100, responsible: 'Juan Perez', date: '2024-01-15', status: 'completado' },
    { id: 'MOV-002', product: 'Panel Solar 450W', type: 'salida', qty: 25, responsible: 'Maria Garcia', date: '2024-01-15', status: 'completado' },
    { id: 'MOV-003', product: 'Vidrio Templado', type: 'entrada', qty: 50, responsible: 'Carlos Lopez', date: '2024-01-14', status: 'completado' },
    { id: 'MOV-004', product: 'Marco de Aluminio', type: 'salida', qty: 80, responsible: 'Ana Martinez', date: '2024-01-14', status: 'pendiente' },
    { id: 'MOV-005', product: 'Panel Bifacial 500W', type: 'salida', qty: 15, responsible: 'Pedro Sanchez', date: '2024-01-13', status: 'completado' },
    { id: 'MOV-006', product: 'Cable PV 4mm', type: 'entrada', qty: 200, responsible: 'Laura Torres', date: '2024-01-13', status: 'completado' },
];

const weeklyProduction = [
            { day: 'Lun', value: 45 },
            { day: 'Mar', value: 62 },
            { day: 'Mie', value: 38 },
            { day: 'Jue', value: 75 },
            { day: 'Vie', value: 58 },
            { day: 'Sab', value: 42 },
            { day: 'Dom', value: 25 },
];

        const sidebar = document.getElementById('sidebar');
        const mainContent = document.getElementById('mainContent');
        const navItems = document.querySelectorAll('.nav-item[data-page]');
        const pageSections = document.querySelectorAll('.page-section');
        const modalOverlay = document.getElementById('modalOverlay');
        const modalTitle = document.getElementById('modalTitle');
        const barChart = document.getElementById('barChart');
        const materiaPrimaGrid = document.getElementById('materiaPrimaGrid');
        const modulosGrid = document.getElementById('modulosGrid');
        const movimientosTable = document.getElementById('movimientosTable');
        const recentMovements = document.getElementById('recentMovements');

        let currentModalType = 'materia';

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            renderBarChart();
            renderMateriaPrima();
            renderModulos();
            renderMovimientos();
            renderRecentMovements();
            setupEventListeners();
        });

        // Event Listeners
        function setupEventListeners() {
            // Navigation
            navItems.forEach(item => {
                item.addEventListener('click', () => {
                    const page = item.dataset.page;
                    navigateTo(page);
                });
            });

            // Mobile menu toggles
            document.querySelectorAll('.menu-toggle, #menuToggle2, #menuToggle3, #menuToggle4, #menuToggle5').forEach(btn => {
                btn.addEventListener('click', toggleSidebar);
            });

            // Logout
            document.getElementById('logoutBtn').addEventListener('click', () => {
                if (confirm('¿Está seguro que desea cerrar sesión?')) {
                    alert('Sesión cerrada exitosamente');
                }
            });

            // Close modal on overlay click
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    closeModal();
                }
            });

            // Keyboard navigation
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
                    closeModal();
                }
            });
}

// Leer parámetros de la URL
    const params = new URLSearchParams(window.location.search);
    const scanValue = params.get("scan");

    // Insertar el valor escaneado en el buscador
    if (scanValue) {
        document.getElementById("searchMateriaPrima").value = scanValue;
        filterMateriaPrima(); // Opcional: aplicar filtrado automático
    }

// ========== BUSCADOR GLOBAL PARA MATERIA PRIMA ==========
function filterMateriaPrima() {
    const search = document.getElementById("searchMateriaPrima").value.toLowerCase();
    const items = document.querySelectorAll("#materiaPrimaGrid .product-card");

    items.forEach(item => {
        const name = item.querySelector("h4").innerText.toLowerCase();
        const code = item.querySelector("span.mono").innerText.toLowerCase();

        item.style.display = (name.includes(search) || code.includes(search)) ? "" : "none";
    });
}

// ========== BUSCADOR GLOBAL PARA MÓDULOS ==========
function filterModulos() {
    const search = document.getElementById("searchModulos").value.toLowerCase();
    const items = document.querySelectorAll("#modulosGrid .product-card");

    items.forEach(item => {
        const name = item.querySelector("h4").innerText.toLowerCase();
        const code = item.querySelector("span.mono").innerText.toLowerCase();

        item.style.display = (name.includes(search) || code.includes(search)) ? "" : "none";
    });
}
        


        // Navigation
        function navigateTo(page) {
            navItems.forEach(item => {
                item.classList.toggle('active', item.dataset.page === page);
            });

            pageSections.forEach(section => {
                section.classList.toggle('active', section.id === page);
            });

            // Close sidebar on mobile after navigation
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('open');
            }

            // Re-animate cards
            setTimeout(() => {
                animateCards();
            }, 100);
        }

        function toggleSidebar() {
            sidebar.classList.toggle('open');
        }

        // Render Functions
        function renderBarChart() {
            const maxValue = Math.max(...weeklyProduction.map(d => d.value));
            barChart.innerHTML = weeklyProduction.map((item, index) => {
                const height = (item.value / maxValue) * 100;
                return `
                    <div class="bar" style="height: ${height}%; animation-delay: ${index * 0.1}s">
                        <span class="bar-label">${item.day}</span>
                    </div>
                `;
            }).join('');
        }

        function renderMateriaPrima() {
            materiaPrimaGrid.innerHTML = materiaPrima.map((item, index) => {
                const stockLevel = item.qty >= item.min ? 'success' : item.qty >= item.min * 0.5 ? 'warning' : 'danger';
                const percentage = Math.min((item.qty / (item.min * 2)) * 100, 100);
                
                return `
                    <div class="product-card" style="transition-delay: ${index * 0.05}s">
                        <div class="product-header">
                            <div>
                                <h4 class="font-semibold">${item.name}</h4>
                                <span class="mono text-sm" style="color: var(--muted)">${item.code}</span>
                            </div>
                            <span class="tag tag-${stockLevel}">${stockLevel === 'success' ? 'OK' : stockLevel === 'warning' ? 'Bajo' : 'Critico'}</span>
                        </div>
                        <div class="product-body">
                            <div class="flex justify-between mb-2">
                                <span style="color: var(--muted)">Cantidad</span>
                                <span class="font-semibold">${item.qty} unidades</span>
                            </div>
                            <div class="flex justify-between mb-3">
                                <span style="color: var(--muted)">Minimo</span>
                                <span>${item.min} unidades</span>
                            </div>
                            <div class="progress-bar mb-3">
                                <div class="progress-fill" style="width: ${percentage}%; background: var(--${stockLevel === 'success' ? 'accent' : stockLevel === 'warning' ? 'warning' : 'danger'})"></div>
                            </div>
                            <div class="flex items-center gap-2 text-sm" style="color: var(--muted)">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                    <circle cx="12" cy="10" r="3"/>
                                </svg>
                                ${item.location}
                            </div>
                        </div>
                        <div class="product-actions">
                            <button class="action-btn edit" onclick="editProduct('materia', ${item.id})">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                </svg>
                                Editar
                            </button>
                            <button class="action-btn" onclick="addMovement(${item.id}, 'entrada')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="12" y1="5" x2="12" y2="19"/>
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                </svg>
                                Entrada
                            </button>
                            <button class="action-btn delete" onclick="addMovement(${item.id}, 'salida')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                </svg>
                                Salida
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
            
            animateCards();
        }

        function renderModulos() {
            modulosGrid.innerHTML = modulos.map((item, index) => {
                const statusClass = item.status === 'disponible' ? 'success' : item.status === 'bajo' ? 'warning' : 'danger';
                const statusText = item.status === 'disponible' ? 'Disponible' : item.status === 'bajo' ? 'Stock Bajo' : 'Agotado';
                
                return `
                    <div class="product-card" style="transition-delay: ${index * 0.05}s">
                        <div class="product-header">
                            <div>
                                <h4 class="font-semibold">${item.name}</h4>
                                <span class="mono text-sm" style="color: var(--muted)">${item.code}</span>
                            </div>
                            <span class="tag tag-${statusClass}">${statusText}</span>
                        </div>
                        <div class="product-body">
                            <div class="grid grid-cols-3 gap-4 mb-4">
                                <div class="text-center p-3 rounded-lg" style="background: var(--bg-secondary)">
                                    <div class="text-lg font-bold" style="color: var(--accent)">${item.power}</div>
                                    <div class="text-xs" style="color: var(--muted)">Potencia</div>
                                </div>
                                <div class="text-center p-3 rounded-lg" style="background: var(--bg-secondary)">
                                    <div class="text-lg font-bold">${item.cells}</div>
                                    <div class="text-xs" style="color: var(--muted)">Celdas</div>
                                </div>
                                <div class="text-center p-3 rounded-lg" style="background: var(--bg-secondary)">
                                    <div class="text-lg font-bold">${item.qty}</div>
                                    <div class="text-xs" style="color: var(--muted)">Stock</div>
                                </div>
                            </div>
                        </div>
                        <div class="product-actions">
                            <button class="action-btn edit" onclick="editProduct('modulo', ${item.id})">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                </svg>
                                Editar
                            </button>
                            <button class="action-btn" onclick="viewDetails('modulo', ${item.id})">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                    <circle cx="12" cy="12" r="3"/>
                                </svg>
                                Detalles
                            </button>
                            <button class="action-btn delete" onclick="deleteProduct('modulo', ${item.id})">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"/>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
            
            animateCards();
        }

        function renderMovimientos() {
            movimientosTable.innerHTML = movimientos.map(item => {
                const typeClass = item.type === 'entrada' ? 'success' : 'danger';
                const statusClass = item.status === 'completado' ? 'success' : 'warning';
                
                return `
                    <tr>
                        <td class="mono" style="color: var(--muted)">${item.id}</td>
                        <td class="font-medium">${item.product}</td>
                        <td><span class="tag tag-${typeClass}">${item.type}</span></td>
                        <td>${item.qty} unidades</td>
                        <td>${item.responsible}</td>
                        <td class="mono text-sm">${item.date}</td>
                        <td><span class="tag tag-${statusClass}">${item.status}</span></td>
                    </tr>
                `;
            }).join('');
        }

        function renderRecentMovements() {
            recentMovements.innerHTML = movimientos.slice(0, 5).map(item => {
                const typeClass = item.type === 'entrada' ? 'success' : 'danger';
                const statusClass = item.status === 'completado' ? 'success' : 'warning';
                
                return `
                    <tr>
                        <td class="font-medium">${item.product}</td>
                        <td><span class="tag tag-${typeClass}">${item.type}</span></td>
                        <td>${item.qty} unid.</td>
                        <td class="mono text-sm">${item.date}</td>
                        <td><span class="tag tag-${statusClass}">${item.status}</span></td>
                    </tr>
                `;
            }).join('');
        }

        // Modal Functions
        function openModal(type) {
            currentModalType = type;
            modalTitle.textContent = type === 'materia' ? 'Nueva Materia Prima' : 'Nuevo Modulo';
            document.getElementById('productForm').reset();
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeModal() {
            modalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        function saveProduct() {
            const name = document.getElementById('productName').value;
            const code = document.getElementById('productCode').value;
            const qty = parseInt(document.getElementById('productQty').value) || 0;
            const min = parseInt(document.getElementById('productMin').value) || 10;
            const location = document.getElementById('productLocation').value;

            if (!name) {
                alert('Por favor ingrese el nombre del producto');
                return;
            }

            if (currentModalType === 'materia') {
                materiaPrima.push({
                    id: materiaPrima.length + 1,
                    name,
                    code: code || `MP-${Date.now().toString().slice(-4)}`,
                    qty,
                    min,
                    location: location || 'Sin ubicacion',
                    type: 'nuevo'
                });
                renderMateriaPrima();
            } else {
                modulos.push({
                    id: modulos.length + 1,
                    name,
                    code: code || `MOD-${Date.now().toString().slice(-4)}`,
                    power: 'N/A',
                    cells: 0,
                    qty,
                    status: qty > 0 ? 'disponible' : 'agotado'
                });
                renderModulos();
            }

            closeModal();
            showNotification('Producto agregado exitosamente');
        }

        function editProduct(type, id) {
            const products = type === 'materia' ? materiaPrima : modulos;
            const product = products.find(p => p.id === id);
            
            if (product) {
                document.getElementById('productName').value = product.name;
                document.getElementById('productCode').value = product.code;
                document.getElementById('productQty').value = product.qty;
                document.getElementById('productMin').value = product.min || 10;
                document.getElementById('productLocation').value = product.location || '';
                
                currentModalType = type;
                modalTitle.textContent = type === 'materia' ? 'Editar Materia Prima' : 'Editar Modulo';
                modalOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }

        function deleteProduct(type, id) {
            if (confirm('¿Está seguro que desea eliminar este producto?')) {
                if (type === 'materia') {
                    const index = materiaPrima.findIndex(p => p.id === id);
                    if (index > -1) {
                        materiaPrima.splice(index, 1);
                        renderMateriaPrima();
                    }
                } else {
                    const index = modulos.findIndex(p => p.id === id);
                    if (index > -1) {
                        modulos.splice(index, 1);
                        renderModulos();
                    }
                }
                showNotification('Producto eliminado');
            }
        }

        function addMovement(productId, type) {
            const product = materiaPrima.find(p => p.id === productId);
            if (product) {
                const qty = prompt(`Ingrese la cantidad para ${type}:`);
                if (qty && !isNaN(qty)) {
                    const movement = {
                        id: `MOV-${Date.now().toString().slice(-4)}`,
                        product: product.name,
                        type,
                        qty: parseInt(qty),
                        responsible: 'Usuario Actual',
                        date: new Date().toISOString().split('T')[0],
                        status: 'completado'
                    };
                    movimientos.unshift(movement);
                    
                    if (type === 'entrada') {
                        product.qty += parseInt(qty);
                    } else {
                        product.qty = Math.max(0, product.qty - parseInt(qty));
                    }
                    
                    renderMateriaPrima();
                    renderMovimientos();
                    renderRecentMovements();
                    showNotification(`Movimiento de ${type} registrado`);
                }
            }
        }

        function viewDetails(type, id) {
            const product = modulos.find(p => p.id === id);
            if (product) {
                alert(`Detalles del producto:\n\nNombre: ${product.name}\nCodigo: ${product.code}\nPotencia: ${product.power}\nCeldas: ${product.cells}\nStock: ${product.qty}\nEstado: ${product.status}`);
            }
        }

        // Animation
        function animateCards() {
            const cards = document.querySelectorAll('.product-card');
            cards.forEach((card, index) => {
                card.classList.remove('visible');
                setTimeout(() => {
                    card.classList.add('visible');
                }, index * 50);
            });
        }

        // Notification
        function showNotification(message) {
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 px-6 py-3 rounded-lg font-medium z-50 slide-in';
            notification.style.background = 'var(--accent)';
            notification.style.color = 'var(--bg)';
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.opacity = '0';
                notification.style.transform = 'translateX(20px)';
                setTimeout(() => notification.remove(), 300);
            }, 3000);
        }

        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);

        // Observe elements on page load
        document.addEventListener('DOMContentLoaded', () => {
            document.querySelectorAll('.stat-card, .chart-container').forEach(el => {
                el.style.opacity = '0';
                el.style.transform = 'translateY(20px)';
                el.style.transition = 'all 0.5s ease';
                observer.observe(el);
            });
            
            setTimeout(() => {
                document.querySelectorAll('.stat-card, .chart-container').forEach(el => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                });
            }, 100);
        });