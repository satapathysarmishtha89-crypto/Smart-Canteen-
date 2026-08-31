const { useState, useEffect } = React;

function App() {
    const [page, setPage] = useState('home');
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('smartCanteenCart')) || []);
    const [menu, setMenu] = useState([]);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        localStorage.setItem('smartCanteenCart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        fetch('/api/menu')
            .then(res => res.json())
            .then(data => setMenu(data))
            .catch(err => console.error("Error fetching menu:", err));
    }, []);

    const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
    const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);

    const addToCart = (item) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
            }
            return [...prev, { ...item, qty: 1 }];
        });
    };

    return (
        <div>
            {/* Navbar */}
            <nav className="navbar navbar-expand-lg premium-navbar fixed-top">
                <div className="container">
                    <a className="navbar-brand fw-bold text-gradient" href="#" onClick={(e) => { e.preventDefault(); setPage('home'); }}>
                        <i className="fa-solid fa-utensils me-2"></i>Smart Canteen
                    </a>
                    <div className="d-flex align-items-center gap-3">
                        <button className="btn btn-link text-dark nav-link d-none d-md-block" onClick={() => setPage('home')}>Home</button>
                        <button className="btn btn-link text-dark nav-link d-none d-md-block" onClick={() => setPage('menu')}>Menu</button>
                        <button className="btn btn-link text-dark nav-link d-none d-md-block" onClick={() => setPage('order')}>Track</button>
                        
                        <button className="btn theme-toggle-btn" onClick={toggleTheme}>
                            <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
                        </button>
                        <button className="btn btn-cart position-relative" onClick={() => setPage('cart')}>
                            <i className="fa-solid fa-cart-shopping"></i>
                            {cartCount > 0 && <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{cartCount}</span>}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Router Logic */}
            <div style={{ marginTop: '80px' }}>
                {page === 'home' && <Home setPage={setPage} menu={menu} addToCart={addToCart} />}
                {page === 'menu' && <Menu menu={menu} addToCart={addToCart} />}
                {page === 'cart' && <Cart cart={cart} setCart={setCart} setPage={setPage} />}
                {page === 'order' && <Order />}
            </div>
            {/* AI Chatbot */}
            <Chatbot />
        </div>
    );
}

function Home({ setPage, menu, addToCart }) {
    const popular = menu.slice(0, 3);
    return (
        <div>
            <section className="hero-section position-relative">
                <div className="hero-bg" style={{ backgroundImage: "url('/images/hero.jpg')" }}></div>
                <div className="hero-overlay"></div>
                <div className="container h-100 position-relative z-index-1">
                    <div className="row h-100 align-items-center">
                        <div className="col-lg-7 text-white fade-in-up">
                            <h1 className="display-3 fw-bolder mb-4">Taste the Premium <br/><span className="text-gradient">Canteen Experience</span></h1>
                            <button className="btn btn-primary btn-lg premium-btn" onClick={() => setPage('menu')}>Order Now</button>
                        </div>
                    </div>
                </div>
            </section>
            <section className="py-5 container">
                <h2 className="fw-bold text-center mb-5 mt-4">Popular <span className="text-gradient">Now</span></h2>
                <div className="row g-4">
                    {popular.map((item, idx) => (
                        <div key={item.id} className={`col-md-4 fade-in-up delay-${idx+1}`}>
                            <div className="card premium-food-card h-100">
                                <div className="card-img-wrapper">
                                    <img src={`/${item.image}`} className="card-img-top" alt={item.name} />
                                    <div className="price-tag">₹{item.price.toFixed(2)}</div>
                                </div>
                                <div className="card-body d-flex flex-column">
                                    <h5 className="card-title fw-bold">{item.name}</h5>
                                    <p className="card-text text-muted small flex-grow-1">{item.desc}</p>
                                    <button className="btn btn-primary w-100 premium-btn mt-3" onClick={() => addToCart(item)}>
                                        <i className="fa-solid fa-plus me-2"></i> Add to Cart
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

function Menu({ menu, addToCart }) {
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    
    const filtered = menu.filter(item => 
        (filter === 'all' || item.category === filter) &&
        (item.name.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="container py-5 fade-in-up">
            <h2 className="fw-bold mb-4">Our <span className="text-gradient">Menu</span></h2>
            <div className="row g-3 mb-4">
                <div className="col-md-8 d-flex gap-2 flex-wrap">
                    {['all', 'burger', 'pizza', 'drink', 'salad'].map(cat => (
                        <button key={cat} className={`btn ${filter === cat ? 'premium-btn' : 'premium-btn-outline-sm text-dark'}`} onClick={() => setFilter(cat)}>
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </button>
                    ))}
                </div>
                <div className="col-md-4">
                    <input type="text" className="form-control" placeholder="Search..." onChange={(e) => setSearch(e.target.value)} />
                </div>
            </div>
            <div className="row g-4">
                {filtered.map(item => (
                    <div key={item.id} className="col-md-4">
                        <div className="card premium-food-card h-100">
                            <div className="card-img-wrapper">
                                <img src={`/${item.image}`} className="card-img-top" alt={item.name} />
                                <div className="price-tag">₹{item.price.toFixed(2)}</div>
                            </div>
                            <div className="card-body">
                                <h5 className="fw-bold">{item.name}</h5>
                                <button className="btn btn-primary w-100 premium-btn mt-3" onClick={() => addToCart(item)}>Add to Cart</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Cart({ cart, setCart, setPage }) {
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const total = subtotal * 1.05;

    const placeOrder = () => {
        if (cart.length === 0) return;
        const payload = { items: cart.map(i => ({ menu_item_id: i.id, qty: i.qty })) };
        
        fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => {
            localStorage.setItem('smartCanteenOrder', JSON.stringify(data));
            setCart([]);
            setPage('order');
        });
    };

    const updateQty = (id, change) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                return { ...item, qty: Math.max(1, item.qty + change) };
            }
            return item;
        }));
    };

    const removeItem = (id) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    return (
        <div className="container py-5 fade-in-up">
            <h2 className="fw-bold mb-4">Your <span className="text-gradient">Cart</span></h2>
            {cart.length === 0 ? <p className="text-muted">Your cart is empty.</p> : (
                <div className="row g-4">
                    <div className="col-lg-8">
                        <div className="card shadow-sm p-4 border-0">
                            {cart.map(item => (
                                <div key={item.id} className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                                    <div className="d-flex align-items-center gap-3">
                                        <img src={`/${item.image}`} width="80" className="rounded shadow-sm" />
                                        <div>
                                            <h6 className="fw-bold mb-1">{item.name}</h6>
                                            <span className="text-muted fw-medium">₹{item.price.toFixed(2)}</span>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <button className="btn btn-sm btn-outline-secondary rounded-circle" onClick={() => updateQty(item.id, -1)} disabled={item.qty <= 1}>
                                            <i className="fa-solid fa-minus"></i>
                                        </button>
                                        <span className="fw-bold px-2">{item.qty}</span>
                                        <button className="btn btn-sm btn-outline-secondary rounded-circle" onClick={() => updateQty(item.id, 1)}>
                                            <i className="fa-solid fa-plus"></i>
                                        </button>
                                        <button className="btn btn-link text-danger ms-2 p-0" onClick={() => removeItem(item.id)}>
                                            <i className="fa-solid fa-trash fs-5"></i>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="col-lg-4">
                        <div className="card shadow-sm p-4 border-0 position-sticky" style={{ top: '100px' }}>
                            <h4 className="fw-bold mb-4">Order Summary</h4>
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Subtotal</span>
                                <span className="fw-medium">₹{subtotal.toFixed(2)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-3">
                                <span className="text-muted">Taxes (5%)</span>
                                <span className="fw-medium">₹{(subtotal * 0.05).toFixed(2)}</span>
                            </div>
                            <hr className="border-secondary opacity-25" />
                            <div className="d-flex justify-content-between mb-4">
                                <span className="fw-bold fs-5">Total</span>
                                <span className="fw-bold fs-5 text-gradient">₹{total.toFixed(2)}</span>
                            </div>
                            <button className="btn btn-primary w-100 premium-btn pulse-anim mt-3" onClick={placeOrder}>Place Order</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function Order() {
    const [order, setOrder] = useState(() => JSON.parse(localStorage.getItem('smartCanteenOrder')));
    const [status, setStatus] = useState(order ? order.status : 0);

    useEffect(() => {
        if (!order) return;
        // Check order status every 5 seconds
        const interval = setInterval(() => {
            fetch(`/api/orders/${order.id}`)
                .then(res => res.json())
                .then(data => setStatus(data.status));
        }, 5000);
        return () => clearInterval(interval);
    }, [order]);

    if (!order) return <div className="container py-5"><h4>No active orders.</h4></div>;

    const steps = ["Placed", "Preparing", "Ready", "Delivered"];

    return (
        <div className="container py-5 fade-in-up text-center">
            <h2 className="fw-bold mb-4">Order <span className="text-gradient">#{order.id}</span></h2>
            <div className="d-flex justify-content-between my-5">
                {steps.map((step, idx) => (
                    <div key={idx} style={{ opacity: status > idx ? 1 : 0.4 }}>
                        <div className={`rounded-circle bg-${status > idx ? 'success' : 'secondary'} text-white d-flex align-items-center justify-content-center mx-auto mb-2`} style={{ width: '40px', height: '40px' }}>
                            {status > idx ? <i className="fa-solid fa-check"></i> : (idx + 1)}
                        </div>
                        <small className="fw-bold">{step}</small>
                    </div>
                ))}
            </div>
            <p className="text-muted">Status updates dynamically from the Python API!</p>
        </div>
    );
}

function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([{ text: "Hi! I'm your Smart Canteen AI. How can I help you?", isBot: true }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        const userMsg = input.trim();
        setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg })
            });
            const data = await res.json();
            setMessages(prev => [...prev, { text: data.response, isBot: true }]);
        } catch (err) {
            setMessages(prev => [...prev, { text: "Error connecting to AI.", isBot: true }]);
        }
        setLoading(false);
    };

    return (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1050 }}>
            {isOpen ? (
                <div className="card shadow-lg border-0" style={{ width: '350px', height: '450px', display: 'flex', flexDirection: 'column' }}>
                    <div className="card-header premium-btn text-white d-flex justify-content-between align-items-center border-0">
                        <span className="fw-bold"><i className="fa-solid fa-robot me-2"></i>AI Assistant</span>
                        <button className="btn btn-sm btn-link text-white p-0 m-0" onClick={() => setIsOpen(false)}><i className="fa-solid fa-xmark fs-5"></i></button>
                    </div>
                    <div className="card-body overflow-auto p-3 flex-grow-1 bg-light" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`d-flex ${msg.isBot ? 'justify-content-start' : 'justify-content-end'}`}>
                                <div className={`p-2 rounded-3 shadow-sm ${msg.isBot ? 'bg-white border' : 'bg-primary text-white'}`} style={{ maxWidth: '85%' }}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {loading && <div className="text-muted small"><i className="fa-solid fa-circle-notch fa-spin me-2"></i>AI is typing...</div>}
                    </div>
                    <div className="card-footer p-2 bg-white border-0">
                        <form onSubmit={sendMessage} className="d-flex gap-2">
                            <input type="text" className="form-control form-control-sm" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask something..." disabled={loading} />
                            <button type="submit" className="btn btn-primary btn-sm premium-btn" disabled={loading}><i className="fa-solid fa-paper-plane"></i></button>
                        </form>
                    </div>
                </div>
            ) : (
                <button className="btn btn-primary btn-lg rounded-circle shadow-lg premium-btn pulse-anim d-flex align-items-center justify-content-center" style={{ width: '60px', height: '60px' }} onClick={() => setIsOpen(true)}>
                    <i className="fa-solid fa-message fs-4"></i>
                </button>
            )}
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
