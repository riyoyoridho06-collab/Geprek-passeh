document.addEventListener('DOMContentLoaded', () => {
    // Admin password (in a real application, this would be server-side)
    const ADMIN_PASSWORD = 'admin123';

    // DOM Elements
    const loginOverlay = document.getElementById('admin-login-overlay');
    const adminPassword = document.getElementById('admin-password');
    const adminLoginBtn = document.getElementById('admin-login-btn');
    const loginError = document.getElementById('login-error');
    const adminDashboard = document.getElementById('admin-dashboard');
    const logoutBtn = document.getElementById('logout-btn');
    const orderModal = document.getElementById('order-modal');
    const orderDetailsContent = document.getElementById('order-details-content');
    const closeModal = document.querySelector('.close-modal');

    // Sidebar navigation
    const sidebarItems = document.querySelectorAll('.admin-sidebar li');
    const sections = document.querySelectorAll('.admin-main > section');

    // Orders management
    const ordersTableBody = document.getElementById('orders-table-body');
    const statusFilter = document.getElementById('status-filter');
    const searchInput = document.getElementById('search-input');
    const noOrdersMessage = document.getElementById('no-orders-message');

    // Stats elements
    const totalOrdersEl = document.getElementById('total-orders');
    const pendingOrdersEl = document.getElementById('pending-orders');
    const processingOrdersEl = document.getElementById('processing-orders');
    const completedOrdersEl = document.getElementById('completed-orders');

    let orders = [];
    let filteredOrders = [];

    // Check if admin is logged in
    function checkAdminLogin() {
        const isLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
        if (isLoggedIn) {
            showAdminDashboard();
        } else {
            loginOverlay.style.display = 'flex';
            adminDashboard.style.display = 'none';
        }
    }

    // Admin login
    adminLoginBtn.addEventListener('click', () => {
        const password = adminPassword.value;
        if (password === ADMIN_PASSWORD) {
            localStorage.setItem('adminLoggedIn', 'true');
            showAdminDashboard();
        } else {
            loginError.style.display = 'block';
            setTimeout(() => {
                loginError.style.display = 'none';
            }, 3000);
        }
    });

    // Allow Enter key for login
    adminPassword.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            adminLoginBtn.click();
        }
    });

    // Show admin dashboard
    function showAdminDashboard() {
        loginOverlay.style.display = 'none';
        adminDashboard.style.display = 'block';
        loadOrders();
        updateStats();
        filterAndSortOrders();
    }

    // Logout
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('adminLoggedIn');
        location.reload(); // Reload page to show login screen
    });

    // Sidebar navigation
    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            const sectionName = item.dataset.section;

            // Update active sidebar item
            sidebarItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Show corresponding section
            sections.forEach(section => {
                section.style.display = section.id === `${sectionName}-section` ? 'block' : 'none';
            });
        });
    });

    // Load orders from localStorage
    function loadOrders() {
        orders = JSON.parse(localStorage.getItem('orders')) || [];
    }

    // Update statistics
    function updateStats() {
        const total = orders.length;
        const pending = orders.filter(order => order.status === 'pending').length;
        const processing = orders.filter(order => order.status === 'processing').length;
        const completed = orders.filter(order => order.status === 'completed').length;

        totalOrdersEl.textContent = total;
        pendingOrdersEl.textContent = pending;
        processingOrdersEl.textContent = processing;
        completedOrdersEl.textContent = completed;
    }

    // Filter and search orders
    function filterAndSortOrders() {
        let filtered = [...orders];

        // Filter by status
        const statusValue = statusFilter.value;
        if (statusValue !== 'all') {
            filtered = filtered.filter(order => order.status === statusValue);
        }

        // Filter by search
        const searchValue = searchInput.value.toLowerCase();
        if (searchValue) {
            filtered = filtered.filter(order =>
                order.nama.toLowerCase().includes(searchValue) ||
                order.alamat.toLowerCase().includes(searchValue) ||
                order.whatsapp.includes(searchValue)
            );
        }

        // Sort by timestamp (newest first)
        filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        filteredOrders = filtered;
        renderOrdersTable();
    }

    // Render orders table
    function renderOrdersTable() {
        ordersTableBody.innerHTML = '';

        if (filteredOrders.length === 0) {
            noOrdersMessage.style.display = 'block';
            return;
        }

        noOrdersMessage.style.display = 'none';

        filteredOrders.forEach(order => {
            const row = document.createElement('tr');

            const statusClass = `status-${order.status}`;
            const statusText = getStatusText(order.status);

            // Get menu items summary
            const menuSummary = order.items.map(item => `${item.name} (${item.quantity})`).join(', ');

            row.innerHTML = `
                <td>${order.id}</td>
                <td>${order.nama}</td>
                <td>${order.whatsapp}</td>
                <td>${order.alamat.substring(0, 30)}${order.alamat.length > 30 ? '...' : ''}</td>
                <td>${menuSummary.substring(0, 50)}${menuSummary.length > 50 ? '...' : ''}</td>
                <td>Rp ${order.total.toLocaleString('id-ID')}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${formatDate(order.timestamp)}</td>
                <td>
                    <button class="action-btn btn-update" data-id="${order.id}">Update</button>
                    <button class="action-btn btn-delete" data-id="${order.id}">Hapus</button>
                </td>
            `;

            ordersTableBody.appendChild(row);
        });

        // Add event listeners to buttons
        document.querySelectorAll('.btn-update').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = parseInt(e.target.dataset.id);
                updateOrderStatus(orderId);
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = parseInt(e.target.dataset.id);
                deleteOrder(orderId);
            });
        });

        // Add click event to rows for details
        document.querySelectorAll('#orders-table-body tr').forEach(row => {
            row.addEventListener('click', (e) => {
                if (!e.target.classList.contains('action-btn')) {
                    const orderId = parseInt(row.cells[0].textContent);
                    showOrderDetails(orderId);
                }
            });
        });
    }

    // Get status text in Indonesian
    function getStatusText(status) {
        const statusMap = {
            'pending': 'Menunggu',
            'processing': 'Diproses',
            'completed': 'Selesai',
            'cancelled': 'Dibatalkan'
        };
        return statusMap[status] || status;
    }

    // Format date
    function formatDate(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleString('id-ID', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Update order status
    function updateOrderStatus(orderId) {
        const order = orders.find(o => o.id === orderId);
        if (!order) return;

        const newStatus = prompt('Pilih status baru:\n1. pending - Menunggu\n2. processing - Diproses\n3. completed - Selesai\n4. cancelled - Dibatalkan\n\nMasukkan status (pending/processing/completed/cancelled):', order.status);
        if (!newStatus || !['pending', 'processing', 'completed', 'cancelled'].includes(newStatus)) {
            alert('Status tidak valid!');
            return;
        }

        const oldStatus = order.status;
        order.status = newStatus;
        localStorage.setItem('orders', JSON.stringify(orders));
        updateStats();
        filterAndSortOrders();

        // If status changed to completed, trigger notification for user
        if (newStatus === 'completed' && oldStatus !== 'completed') {
            // This will be checked by the user-side script when they login or refresh
            alert('Status pesanan berhasil diperbarui! Pelanggan akan diberitahu melalui notifikasi.');
        } else {
            alert('Status pesanan berhasil diperbarui!');
        }
    }

    // Delete order
    function deleteOrder(orderId) {
        if (!confirm('Apakah Anda yakin ingin menghapus pesanan ini? Tindakan ini tidak dapat dibatalkan.')) return;

        orders = orders.filter(o => o.id !== orderId);
        localStorage.setItem('orders', JSON.stringify(orders));
        updateStats();
        filterAndSortOrders();
        alert('Pesanan berhasil dihapus!');
    }

    // Show order details
    function showOrderDetails(orderId) {
        const order = orders.find(o => o.id === orderId);
        if (!order) return;

        const statusClass = `status-${order.status}`;
        const statusText = getStatusText(order.status);

        orderDetailsContent.innerHTML = `
            <h3>Detail Pesanan #${order.id}</h3>
            <div class="order-details-grid">
                <div class="order-detail-item">
                    <strong>Nama:</strong> ${order.nama}
                </div>
                <div class="order-detail-item">
                    <strong>Telepon:</strong> ${order.whatsapp}
                </div>
                <div class="order-detail-item">
                    <strong>Alamat:</strong> ${order.alamat}
                </div>
                <div class="order-detail-item">
                    <strong>Level Pedas:</strong> ${order.levelPedas}
                </div>
                <div class="order-detail-item">
                    <strong>Pembayaran:</strong> ${order.pembayaran}
                </div>
                <div class="order-detail-item">
                    <strong>Status:</strong> <span class="status-badge ${statusClass}">${statusText}</span>
                </div>
                <div class="order-detail-item">
                    <strong>Waktu Pesan:</strong> ${formatDate(order.timestamp)}
                </div>
                <div class="order-detail-item">
                    <strong>User ID:</strong> ${order.userId || 'N/A'}
                </div>
            </div>
            <div class="order-items">
                <h4>Detail Menu:</h4>
                ${order.items.map(item => `
                    <div class="order-item">
                        <span>${item.name} x${item.quantity}</span>
                        <span>Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</span>
                    </div>
                `).join('')}
                <hr>
                <div class="order-item">
                    <strong>Total Bayar:</strong>
                    <strong>Rp ${order.total.toLocaleString('id-ID')}</strong>
                </div>
            </div>
        `;

        orderModal.style.display = 'block';
    }

    // Close modal
    closeModal.onclick = () => {
        orderModal.style.display = 'none';
    };

    window.onclick = (event) => {
        if (event.target == orderModal) {
            orderModal.style.display = 'none';
        }
    };

    // Event listeners for filters
    statusFilter.addEventListener('change', filterAndSortOrders);
    searchInput.addEventListener('input', filterAndSortOrders);

    // Initial check
    checkAdminLogin();
});
