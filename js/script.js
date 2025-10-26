document.addEventListener('DOMContentLoaded', () => {

    const navbar = document.querySelector('.navbar');
    const cartContainer = document.querySelector('.shopping-cart-container');
    const loginModal = document.querySelector('.login-register-modal');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const orderForm = document.getElementById('order-form');
    const successModal = document.getElementById('success-modal');

    // Toggle mobile navbar
    document.querySelector('#menu-btn').onclick = () => {
        navbar.classList.toggle('active');
        cartContainer.classList.remove('active');
        loginModal.classList.remove('active');
    };

    // Toggle shopping cart
    document.querySelector('#cart-btn').onclick = () => {
        cartContainer.classList.toggle('active');
        navbar.classList.remove('active');
        loginModal.classList.remove('active');
        notificationContainer.classList.remove('active');
    };

    document.querySelector('#close-cart-btn').onclick = () => {
        cartContainer.classList.remove('active');
    };

    // Notification panel
    const notificationContainer = document.querySelector('.notification-container');

    // Toggle notification panel
    document.querySelector('#notification-btn').onclick = () => {
        notificationContainer.classList.toggle('active');
        navbar.classList.remove('active');
        cartContainer.classList.remove('active');
        loginModal.classList.remove('active');
    };

    document.querySelector('#close-notification-btn').onclick = () => {
        notificationContainer.classList.remove('active');
    };

    // Toggle login modal (removed because handled in login-btn event listener)

    document.querySelector('#close-login-btn').onclick = () => {
        loginModal.classList.remove('active');
    };

    // User authentication state
    let currentUser = null;

    // Check if user is logged in on page load
    function checkLoginStatus() {
        const loggedInUser = localStorage.getItem('currentUser');
        if (loggedInUser) {
            currentUser = JSON.parse(loggedInUser);
            updateUIForLoggedInUser();
        }
    }

    // Update UI for logged in user
    function updateUIForLoggedInUser() {
        const loginBtn = document.getElementById('login-btn');
        loginBtn.innerHTML = '<div class="fas fa-user-check"></div>';
        loginBtn.title = `Logged in as ${currentUser.username}`;

        // Pre-fill order form with user data
        document.getElementById('nama').value = currentUser.nama;
        document.getElementById('whatsapp').value = currentUser.whatsapp || '';
        document.getElementById('alamat').value = currentUser.alamat || '';
    }

    // Switch between login and register forms
    document.getElementById('show-register').onclick = (e) => {
        e.preventDefault();
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
    };

    document.getElementById('show-login').onclick = (e) => {
        e.preventDefault();
        registerForm.classList.remove('active');
        loginForm.classList.add('active');
    };

    // Login form submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = loginForm.querySelector('input[type="text"]').value;
        const password = loginForm.querySelector('input[type="password"]').value;

        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            updateUIForLoggedInUser();
            loginModal.classList.remove('active');
            showNotification('Login berhasil!');
            checkForCompletedOrders(); // Check for notifications after login
        } else {
            showNotification('Username atau password salah!');
        }
    });

    // Register form submission
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nama = registerForm.querySelector('input[type="text"]').value;
        const username = registerForm.querySelectorAll('input[type="text"]')[1].value;
        const password = registerForm.querySelector('input[type="password"]').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        // Validation
        if (password !== confirmPassword) {
            showNotification('Password dan konfirmasi password tidak cocok!');
            return;
        }

        if (password.length < 6) {
            showNotification('Password minimal 6 karakter!');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users')) || [];
        const existingUser = users.find(u => u.username === username);

        if (existingUser) {
            showNotification('Username sudah digunakan!');
            return;
        }

        const newUser = { nama, username, password };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        updateUIForLoggedInUser();
        loginModal.classList.remove('active');
        showNotification('Registrasi berhasil!');
    });

    // Logout functionality
    document.getElementById('login-btn').addEventListener('click', () => {
        if (currentUser) {
            // If logged in, show logout option
            if (confirm('Apakah Anda ingin logout?')) {
                currentUser = null;
                localStorage.removeItem('currentUser');
                const loginBtn = document.getElementById('login-btn');
                loginBtn.innerHTML = '<div class="fas fa-user"></div>';
                loginBtn.title = 'Login';
                showNotification('Logout berhasil!');
            }
            return;
        }
        // If not logged in, show login modal
        loginModal.classList.toggle('active');
        navbar.classList.remove('active');
        cartContainer.classList.remove('active');
        notificationContainer.classList.remove('active');
    });

    // Header auto-hide/show functionality
    let headerTimeout;
    const header = document.querySelector('.header');

    function showHeader() {
        header.classList.add('visible');
        clearTimeout(headerTimeout);
        headerTimeout = setTimeout(() => {
            header.classList.remove('visible');
        }, 3000); // Hide after 3 seconds of no mouse movement
    }

    function hideHeader() {
        clearTimeout(headerTimeout);
        headerTimeout = setTimeout(() => {
            header.classList.remove('visible');
        }, 500); // Small delay before hiding
    }

    // Show header on mouse move to top of screen
    document.addEventListener('mousemove', (e) => {
        if (e.clientY <= 50) { // Mouse within top 50px of screen
            showHeader();
        } else if (e.clientY > 150) { // Mouse below header area
            hideHeader();
        }
    });

    // Show header initially
    setTimeout(() => {
        header.classList.add('visible');
        headerTimeout = setTimeout(() => {
            header.classList.remove('visible');
        }, 3000);
    }, 1000);

    // Close modals on window scroll
    window.onscroll = () => {
        navbar.classList.remove('active');
        // cartContainer.classList.remove('active'); // Optional: keep cart open on scroll
        // loginModal.classList.remove('active'); // Optional: keep login open on scroll
    };

    // Page Loader with Animation
    function loader() {
        document.querySelector('.loader-container').classList.add('fade-out');
    }

    function fadeOut() {
        setTimeout(loader, 2000); // Simulate loading time
    }

    // Animate elements on scroll
    function animateOnScroll() {
        const elements = document.querySelectorAll('.menu .box, .about .row, .contact .row');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = 'fadeInUp 0.8s ease-out forwards';
                    entry.target.style.opacity = '0';
                    setTimeout(() => {
                        entry.target.style.opacity = '1';
                    }, 100);
                }
            });
        }, { threshold: 0.1 });

        elements.forEach(el => observer.observe(el));
    }

    window.onload = () => {
        fadeOut();
        checkLoginStatus();
        loadNotifications();
        checkForCompletedOrders();
        animateOnScroll();
    };

    // --- Shopping Cart Logic ---
    let cart = [];

    // --- Notification Logic ---
    let notifications = [];

    // Load notifications from localStorage
    function loadNotifications() {
        notifications = JSON.parse(localStorage.getItem('notifications')) || [];
        updateNotificationDisplay();
    }

    // Update notification display
    function updateNotificationDisplay() {
        const notificationList = document.getElementById('notification-list');
        const notificationBtn = document.getElementById('notification-btn');

        if (notifications.length === 0) {
            notificationList.innerHTML = '<p class="no-notifications">Tidak ada notifikasi.</p>';
        } else {
            notificationList.innerHTML = notifications.map(notification => `
                <div class="notification-item">
                    <h4>${notification.title}</h4>
                    <p>${notification.message}</p>
                    <div class="notification-time">${formatNotificationTime(notification.timestamp)}</div>
                </div>
            `).join('');
        }

        // Update notification badge
        if (notifications.length > 0) {
            notificationBtn.classList.add('has-notifications');
        } else {
            notificationBtn.classList.remove('has-notifications');
        }
    }

    // Format notification time
    function formatNotificationTime(timestamp) {
        const now = new Date();
        const notificationTime = new Date(timestamp);
        const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60));

        if (diffInMinutes < 1) return 'Baru saja';
        if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
        if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} jam yang lalu`;
        return notificationTime.toLocaleDateString('id-ID');
    }

    // Add notification
    function addNotification(title, message) {
        const notification = {
            id: Date.now(),
            title: title,
            message: message,
            timestamp: new Date().toISOString(),
            read: false
        };
        notifications.unshift(notification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
        updateNotificationDisplay();
        showNotification('Notifikasi baru diterima!');
    }

    // Check for completed orders and notify user
    function checkForCompletedOrders() {
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));

        if (currentUser) {
            const userOrders = orders.filter(order => order.userId === currentUser.username && order.status === 'completed');
            userOrders.forEach(order => {
                const existingNotification = notifications.find(n => n.title === `Pesanan #${order.id} Selesai`);
                if (!existingNotification) {
                    addNotification(
                        `Pesanan #${order.id} Selesai`,
                        `Pesanan Anda telah selesai dan siap diantar. Total: Rp ${order.total.toLocaleString('id-ID')}`
                    );
                }
            });
        }
    }

    // Add to cart functionality
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const box = e.target.closest('.box');
            const id = box.dataset.id;
            const name = box.dataset.name;
            const price = parseInt(box.dataset.price);

            // Check for addons
            const addons = [];
            box.querySelectorAll('.addon-checkbox:checked').forEach(checkbox => {
                addons.push({
                    name: checkbox.dataset.addon,
                    price: parseInt(checkbox.dataset.price)
                });
            });

            // Calculate total price including addons
            let totalPrice = price;
            addons.forEach(addon => {
                totalPrice += addon.price;
            });

            // Check if item already in cart
            const existingItem = cart.find(item => item.id === id && JSON.stringify(item.addons) === JSON.stringify(addons));

            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    id: id,
                    name: name,
                    price: price,
                    addons: addons,
                    totalPrice: totalPrice,
                    quantity: 1
                });
            }

            updateCartDisplay();
            showNotification('Item berhasil ditambahkan ke keranjang!');
        });
    });



    function updateCartDisplay() {
        const cartItemsContainer = document.getElementById('cart-items');
        const cartTotalPriceEl = document.getElementById('cart-total-price');
        const orderSummaryContainer = document.getElementById('order-summary-items');
        const finalTotalPriceEl = document.getElementById('final-total-price');

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Keranjang Anda masih kosong.</p>';
            orderSummaryContainer.innerHTML = '<p>Pilih menu di atas untuk memulai pesanan.</p>';
        } else {
            cartItemsContainer.innerHTML = cart.map(item => {
                let itemName = item.name;
                if (item.addons && item.addons.length > 0) {
                    itemName += ' + ' + item.addons.map(addon => addon.name).join(', ');
                }
                return `
                    <div class="cart-item" data-id="${item.id}">
                        <img src="images/geprek-original.jpg" alt="${item.name}">
                        <div class="item-info">
                            <h4>${itemName}</h4>
                            <div class="price">Rp ${item.totalPrice.toLocaleString('id-ID')}</div>
                        </div>
                        <div class="quantity-controls">
                            <button class="decrease-qty">-</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="increase-qty">+</button>
                        </div>
                        <i class="fas fa-trash remove-item"></i>
                    </div>
                `;
            }).join('');

            orderSummaryContainer.innerHTML = cart.map(item => {
                let itemName = item.name;
                if (item.addons && item.addons.length > 0) {
                    itemName += ' + ' + item.addons.map(addon => addon.name).join(', ');
                }
                return `
                    <div class="order-summary-item">
                        <span>${itemName} (x${item.quantity})</span>
                        <span>Rp ${(item.totalPrice * item.quantity).toLocaleString('id-ID')}</span>
                    </div>
                `;
            }).join('');
        }

        const totalPrice = cart.reduce((total, item) => total + (item.totalPrice * item.quantity), 0);
        cartTotalPriceEl.innerText = `Rp ${totalPrice.toLocaleString('id-ID')}`;
        finalTotalPriceEl.innerText = `Rp ${totalPrice.toLocaleString('id-ID')}`;

        addCartEventListeners();
    }

    function addCartEventListeners() {
        document.querySelectorAll('.remove-item').forEach(button => {
            button.onclick = (e) => {
                const id = e.target.closest('.cart-item').dataset.id;
                cart = cart.filter(item => item.id !== id);
                updateCartDisplay();
            };
        });

        document.querySelectorAll('.increase-qty').forEach(button => {
            button.onclick = (e) => {
                const id = e.target.closest('.cart-item').dataset.id;
                const item = cart.find(item => item.id === id);
                item.quantity++;
                updateCartDisplay();
            };
        });

        document.querySelectorAll('.decrease-qty').forEach(button => {
            button.onclick = (e) => {
                const id = e.target.closest('.cart-item').dataset.id;
                const item = cart.find(item => item.id === id);
                if (item.quantity > 1) {
                    item.quantity--;
                } else {
                    cart = cart.filter(cartItem => cartItem.id !== id);
                }
                updateCartDisplay();
            };
        });
    }

    // --- Order Form Logic ---
    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (cart.length === 0) {
            alert('Keranjang Anda kosong. Silakan pilih menu terlebih dahulu.');
            return;
        }

        const formData = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            nama: document.getElementById('nama').value,
            whatsapp: document.getElementById('whatsapp').value,
            alamat: document.getElementById('alamat').value,
            pembayaran: document.querySelector('input[name="payment"]:checked').value,
            items: cart,
            total: cart.reduce((total, item) => total + (item.totalPrice * item.quantity), 0),
            status: 'pending',
            userId: currentUser ? currentUser.username : null
        };

        // Save to localStorage
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(formData);
        localStorage.setItem('orders', JSON.stringify(orders));

        displaySuccessModal(formData);

        // Reset form and cart
        orderForm.reset();
        cart = [];
        updateCartDisplay();
    });

    // --- Success Modal Logic ---
    function displaySuccessModal(data) {
        const summaryEl = document.getElementById('success-summary');
        summaryEl.innerHTML = `
            <p><strong>Nama:</strong> ${data.nama}</p>
            <p><strong>WhatsApp:</strong> ${data.whatsapp}</p>
            <p><strong>Alamat:</strong> ${data.alamat}</p>
            <p><strong>Pembayaran:</strong> ${data.pembayaran}</p>
            <hr>
            <h4>Ringkasan Pesanan:</h4>
            ${data.items.map(item => {
                let itemName = item.name;
                if (item.addons && item.addons.length > 0) {
                    itemName += ' + ' + item.addons.map(addon => addon.name).join(', ');
                }
                return `<p>${itemName} x${item.quantity} - Rp ${(item.totalPrice * item.quantity).toLocaleString('id-ID')}</p>`;
            }).join('')}
            <hr>
            <p><strong>Total Bayar:</strong> Rp ${data.total.toLocaleString('id-ID')}</p>
        `;
        successModal.style.display = 'block';
    }

    document.querySelector('.close-button').onclick = () => {
        successModal.style.display = 'none';
    };

    window.onclick = (event) => {
        if (event.target == successModal) {
            successModal.style.display = 'none';
        }
    };

    // --- Simple Notification --- 
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerText = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2500);
    }

    // Add CSS for notification dynamically
    const style = document.createElement('style');
    style.innerHTML = `
        .notification {
            position: fixed;
            top: 100px;
            right: 20px;
            background-color: var(--primary-color);
            color: white;
            padding: 15px 25px;
            border-radius: 5px;
            z-index: 9999;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.3s ease-in-out;
        }
        .notification.show {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(style);

});
