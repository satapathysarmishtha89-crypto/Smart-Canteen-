// Smart Canteen - Core Logic

// Menu Data Array (Simulating a database)
const menuItems = [
    { id: 1, name: "Gourmet Double Burger", category: "burger", price: 8.99, image: "images/burger.jpg", desc: "Artisan bun, double beef patty, melting cheddar, and fresh lettuce." },
    { id: 2, name: "Wood-Fired Margherita", category: "pizza", price: 12.50, image: "images/pizza.jpg", desc: "Classic wood-fired pizza with fresh mozzarella and basil leaves." },
    { id: 3, name: "Icy Mint Lemonade", category: "drink", price: 4.00, image: "images/drink.jpg", desc: "Refreshing craft soda with fresh lemon slices and mint." },
    { id: 4, name: "Classic Cheeseburger", category: "burger", price: 6.99, image: "images/burger.jpg", desc: "Single patty with American cheese, pickles and ketchup." },
    { id: 5, name: "Pepperoni Passion", category: "pizza", price: 14.50, image: "images/pizza.jpg", desc: "Loaded with spicy pepperoni and extra cheese." },
    { id: 6, name: "Caesar Salad", category: "salad", price: 7.50, image: "images/drink.jpg", desc: "Crisp romaine, parmesan, croutons and caesar dressing." }
];

$(document).ready(function () {
    // 1. Theme Toggling (Dark/Light Mode)
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    $('#themeToggle').on('click', function () {
        const theme = document.documentElement.getAttribute('data-theme');
        const newTheme = theme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        const icon = $('#themeToggle i');
        if (theme === 'dark') {
            icon.removeClass('fa-moon').addClass('fa-sun');
        } else {
            icon.removeClass('fa-sun').addClass('fa-moon');
        }
    }

    // 2. Global Cart Count initialization
    updateCartBadge();

    // 3. Menu Page Logic (Render, Filter, Search)
    if (window.location.pathname.includes('menu.html')) {
        renderMenu(menuItems);

        // Parse URL params for initial category
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        if (categoryParam) {
            $(`#categoryFilters button[data-filter="${categoryParam}"]`).click();
            filterMenu();
        }

        // Category Filter Click
        $('#categoryFilters button').on('click', function() {
            $('#categoryFilters button').removeClass('active');
            $(this).addClass('active');
            filterMenu();
        });

        // Search Input Keyup
        $('#searchInput').on('keyup', function() {
            filterMenu();
        });
    }

    // 4. Add to Cart functionality (Event Delegation for dynamically rendered items)
    $(document).on('click', '.add-to-cart-btn', function (e) {
        e.preventDefault();
        
        const btn = $(this);
        const id = btn.data('id');
        const name = btn.data('name');
        const price = parseFloat(btn.data('price'));
        const image = btn.closest('.card').find('img').attr('src');
        
        // Add visual feedback to button
        const originalText = btn.html();
        btn.html('<i class="fa-solid fa-check me-2"></i> Added');
        btn.removeClass('btn-primary').addClass('btn-success');
        
        setTimeout(() => {
            btn.html(originalText);
            btn.removeClass('btn-success').addClass('btn-primary');
        }, 1500);

        addToCart({ id, name, price, image, qty: 1 });
        
        // Show Bootstrap Toast
        const toastEl = document.getElementById('cartToast');
        if (toastEl) {
            const toast = new bootstrap.Toast(toastEl);
            toast.show();
        }
    });

});

// Menu Rendering Function
function renderMenu(items) {
    const container = $('#menuContainer');
    container.empty();

    if (items.length === 0) {
        $('#noResults').removeClass('d-none');
    } else {
        $('#noResults').addClass('d-none');
        
        items.forEach((item, index) => {
            const delayClass = `delay-${(index % 3) + 1}`; // For staggered animation
            const cardHtml = `
                <div class="col-md-6 col-lg-4 fade-in-up ${delayClass}">
                    <div class="card premium-food-card h-100">
                        <div class="card-img-wrapper">
                            <img src="${item.image}" class="card-img-top" alt="${item.name}">
                            <div class="price-tag">$${item.price.toFixed(2)}</div>
                        </div>
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title fw-bold">${item.name}</h5>
                            <p class="card-text text-muted small flex-grow-1">${item.desc}</p>
                            <button class="btn btn-primary w-100 mt-3 premium-btn add-to-cart-btn" 
                                    data-id="${item.id}" 
                                    data-name="${item.name}" 
                                    data-price="${item.price}">
                                <i class="fa-solid fa-plus me-2"></i> Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;
            container.append(cardHtml);
        });
    }
}

// Menu Filtering Function
function filterMenu() {
    const activeCategory = $('#categoryFilters button.active').data('filter');
    const searchQuery = $('#searchInput').val().toLowerCase();

    const filteredItems = menuItems.filter(item => {
        const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery) || item.desc.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesSearch;
    });

    renderMenu(filteredItems);
}

// Global Cart Functions
function getCart() {
    return JSON.parse(localStorage.getItem('smartCanteenCart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('smartCanteenCart', JSON.stringify(cart));
}

function addToCart(item) {
    let cart = getCart();
    let existing = cart.find(c => c.id === item.id);
    
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push(item);
    }
    
    saveCart(cart);
    updateCartBadge();
}

function updateCartBadge() {
    let cart = getCart();
    let count = cart.reduce((total, item) => total + item.qty, 0);
    $('#cartBadgeCount').text(count);
    
    if(count > 0) {
        $('#cartBadgeCount').removeClass('d-none');
    } else {
        $('#cartBadgeCount').addClass('d-none');
    }
}

// Cart Page Logic
$(document).ready(function() {
    if (window.location.pathname.includes('cart.html')) {
        renderCart();

        // Quantity Increase
        $(document).on('click', '.cart-qty-plus', function() {
            const id = $(this).data('id');
            updateCartQty(id, 1);
        });

        // Quantity Decrease
        $(document).on('click', '.cart-qty-minus', function() {
            const id = $(this).data('id');
            updateCartQty(id, -1);
        });

        // Remove Item
        $(document).on('click', '.cart-remove-btn', function() {
            const id = $(this).data('id');
            removeFromCart(id);
        });

        // Place Order
        $('#placeOrderBtn').on('click', function() {
            const cart = getCart();
            if (cart.length > 0) {
                // Save order details
                const orderData = {
                    id: 'ORD-' + Math.floor(Math.random() * 100000),
                    items: cart,
                    status: 1, // 1: Placed, 2: Preparing, 3: Ready, 4: Delivered
                    time: new Date().toISOString()
                };
                localStorage.setItem('smartCanteenOrder', JSON.stringify(orderData));
                
                // Clear cart
                localStorage.removeItem('smartCanteenCart');
                
                // Redirect to order tracking
                window.location.href = 'order.html';
            }
        });
    }
});

function renderCart() {
    const container = $('#cartItemsContainer');
    const cart = getCart();
    container.empty();

    if (cart.length === 0) {
        container.html(`
            <div class="text-center py-5">
                <i class="fa-solid fa-cart-shopping text-muted fs-1 mb-3"></i>
                <h4 class="fw-bold">Your cart is empty</h4>
                <p class="text-muted">Looks like you haven't added anything yet.</p>
                <a href="menu.html" class="btn btn-primary premium-btn mt-3">Browse Menu</a>
            </div>
        `);
        $('#placeOrderBtn').prop('disabled', true);
        updateOrderSummary(0);
        return;
    }

    $('#placeOrderBtn').prop('disabled', false);
    let subtotal = 0;

    cart.forEach(item => {
        subtotal += (item.price * item.qty);
        const itemHtml = `
            <div class="row align-items-center mb-4 cart-item">
                <div class="col-3 col-md-2">
                    <img src="${item.image}" alt="${item.name}" class="img-fluid rounded-3 shadow-sm" style="height: 70px; width: 100%; object-fit: cover;">
                </div>
                <div class="col-9 col-md-4">
                    <h6 class="fw-bold mb-1">${item.name}</h6>
                    <span class="text-muted small">$${item.price.toFixed(2)}</span>
                </div>
                <div class="col-6 col-md-3 mt-3 mt-md-0">
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm btn-outline-secondary cart-qty-minus rounded-circle d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;" data-id="${item.id}">
                            <i class="fa-solid fa-minus"></i>
                        </button>
                        <span class="mx-3 fw-medium">${item.qty}</span>
                        <button class="btn btn-sm btn-outline-secondary cart-qty-plus rounded-circle d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;" data-id="${item.id}">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
                <div class="col-6 col-md-3 mt-3 mt-md-0 d-flex justify-content-between align-items-center">
                    <span class="fw-bold">$${(item.price * item.qty).toFixed(2)}</span>
                    <button class="btn btn-link text-danger cart-remove-btn p-0" data-id="${item.id}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
            <hr class="border-secondary opacity-10">
        `;
        container.append(itemHtml);
    });

    updateOrderSummary(subtotal);
}

function updateCartQty(id, change) {
    let cart = getCart();
    let item = cart.find(c => c.id === id);
    if (item) {
        item.qty += change;
        if (item.qty <= 0) {
            cart = cart.filter(c => c.id !== id);
        }
        saveCart(cart);
        renderCart();
        updateCartBadge();
    }
}

function removeFromCart(id) {
    let cart = getCart();
    cart = cart.filter(c => c.id !== id);
    saveCart(cart);
    renderCart();
    updateCartBadge();
}

function updateOrderSummary(subtotal) {
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    $('#cartSubtotal').text(`$${subtotal.toFixed(2)}`);
    $('#cartTax').text(`$${tax.toFixed(2)}`);
    $('#cartTotal').text(`$${total.toFixed(2)}`);
}

// Order Tracking Logic
$(document).ready(function() {
    if (window.location.pathname.includes('order.html')) {
        const orderData = JSON.parse(localStorage.getItem('smartCanteenOrder'));
        
        if (!orderData) {
            $('#noOrderFound').removeClass('d-none');
            return;
        }

        $('#orderStatusContainer').removeClass('d-none');
        $('#orderIdDisplay').text('#' + orderData.id);
        
        // Simulate order progress
        let currentStatus = orderData.status;
        updateStepper(currentStatus);
        
        if (currentStatus < 4) {
            const statuses = [
                { status: 2, delay: 5000, msg: "Your food is being prepared by our chefs." },
                { status: 3, delay: 10000, msg: "Your order is ready!" },
                { status: 4, delay: 15000, msg: "Enjoy your meal!" }
            ];
            
            statuses.forEach(step => {
                if (step.status > currentStatus) {
                    setTimeout(() => {
                        updateStepper(step.status);
                        $('#statusMessage').text(step.msg);
                        
                        // Update localStorage to persist state
                        orderData.status = step.status;
                        localStorage.setItem('smartCanteenOrder', JSON.stringify(orderData));
                        
                        if (step.status === 4) {
                            $('#etaDisplay').text('Delivered');
                            $('#statusMessage').hide();
                            $('#postOrderActions').removeClass('d-none');
                        } else if (step.status === 3) {
                            $('#etaDisplay').text('Now');
                        } else if (step.status === 2) {
                            $('#etaDisplay').text('10 mins');
                        }
                    }, step.delay);
                }
            });
        } else {
             $('#etaDisplay').text('Delivered');
             $('#statusMessage').hide();
             $('#postOrderActions').removeClass('d-none');
        }
    }
});

function updateStepper(status) {
    for (let i = 1; i <= 4; i++) {
        if (i <= status) {
            $(`#step${i}`).addClass('completed');
            if (i > 1) {
                $(`#step${i} .step-counter`).html('<i class="fa-solid fa-check"></i>');
            }
        }
    }
}

// Feedback Page Logic
$(document).ready(function() {
    if (window.location.pathname.includes('feedback.html')) {
        
        // Star Rating Logic
        $('.star-rating i').on('click', function() {
            const value = $(this).data('value');
            $('#ratingValue').val(value);
            
            $('.star-rating i').each(function() {
                if ($(this).data('value') <= value) {
                    $(this).addClass('active').removeClass('fa-regular').addClass('fa-solid');
                } else {
                    $(this).removeClass('active').addClass('fa-regular').removeClass('fa-solid');
                }
            });
            $('#ratingError').addClass('d-none');
        });

        // Hover Effect
        $('.star-rating i').hover(
            function() {
                const hoverVal = $(this).data('value');
                $('.star-rating i').each(function() {
                    if ($(this).data('value') <= hoverVal) {
                        $(this).css('color', '#ffc107');
                    }
                });
            },
            function() {
                const currentVal = $('#ratingValue').val();
                $('.star-rating i').each(function() {
                    if (!currentVal || $(this).data('value') > currentVal) {
                        $(this).css('color', '#ccc');
                    }
                });
            }
        );

        // Form Submit
        $('#feedbackForm').on('submit', function(e) {
            e.preventDefault();
            const rating = $('#ratingValue').val();
            
            if (!rating) {
                $('#ratingError').removeClass('d-none');
                return;
            }

            // Simulate form submission
            $(this).find('button[type="submit"]').html('<i class="fa-solid fa-spinner fa-spin me-2"></i>Submitting...');
            
            setTimeout(() => {
                $('#feedbackFormContainer').slideUp();
                $('#thankYouMessage').removeClass('d-none').hide().fadeIn();
            }, 1000);
        });
    }
});
