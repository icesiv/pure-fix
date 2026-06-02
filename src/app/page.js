'use client';

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

// Hardcoded Static Products Catalog
const PRODUCTS = [
  {
    id: "aerobook",
    name: "AeroBook Pro 16",
    price: 1899.99,
    category: "laptop",
    specs: "Apple M3 Pro / 16GB Unified RAM / 512GB High-Speed SSD",
    img: "/assets/hero_laptop.png"
  },
  {
    id: "quantum-alpha",
    name: "Quantum Alpha PC",
    price: 3499.99,
    category: "computer",
    specs: "RTX 5080 / Intel Core Ultra 9 / 32GB DDR5 / Dual Custom Loop",
    img: "/assets/apex_rig.png"
  },
  {
    id: "neurobuds",
    name: "NeuroBuds Active",
    price: 199.99,
    category: "gadget",
    specs: "Bio-sensing / Active Hybrid ANC / 48hr Battery Case / Waterproof",
    img: "/assets/neurobuds.png"
  },
  {
    id: "zenith",
    name: "Zenith Carbon Book",
    price: 1599.99,
    category: "laptop",
    specs: "Intel Core Ultra 7 / 32GB RAM / 1TB Gen5 SSD / OLED touchscreen",
    img: "/assets/hero_laptop.png"
  },
  {
    id: "vortex-prime",
    name: "Vortex Prime Rig",
    price: 2299.99,
    category: "computer",
    specs: "AMD Ryzen 9 9950X / RTX 4070 Ti / 64GB DDR5 / Air-Cooled Pro",
    img: "/assets/apex_rig.png"
  },
  {
    id: "auraring",
    name: "AuraRing Elite",
    price: 299.99,
    category: "gadget",
    specs: "Titanium Core / Continuous HR / Sleep Score / Contactless Pay",
    img: "/assets/neurobuds.png"
  }
];

// Initial mock database for Repair Status Tracker
const INITIAL_TRACKING_DB = {
  'PF-8921': {
    status: 'Under Diagnostics',
    step: 1,
    logs: [
      { time: 'Today, 10:45 AM', text: 'Diagnostic analysis check initiated on logic board under microscope.' },
      { time: 'Yesterday, 02:15 PM', text: 'Device checked-in into physical laboratory inventory.' }
    ]
  },
  'PF-4052': {
    status: 'Active Repair',
    step: 2,
    logs: [
      { time: 'Today, 09:30 AM', text: 'Micro-soldering active. Swapping out corroded capacitor C7021.' },
      { time: 'Yesterday, 04:00 PM', text: 'Diagnostic validation complete. Identified trace-level corrosion.' },
      { time: 'Yesterday, 11:15 AM', text: 'Device checked-in into physical laboratory inventory.' }
    ]
  },
  'PF-1194': {
    status: 'Ready for Pickup',
    step: 4,
    logs: [
      { time: '2 Days Ago, 03:00 PM', text: 'Quality Assurance checklist completed. Fully certified.' },
      { time: '3 Days Ago, 01:45 PM', text: 'Board cleaning & thermal paste application completed.' },
      { time: '3 Days Ago, 09:00 AM', text: 'Soldering complete. Board diagnostics pass standard tests.' }
    ]
  }
};

const BASE_COSTS = {
  board: 150,
  screen: 120,
  battery: 60,
  tuneup: 50
};

export default function Home() {
  // --- States ---
  const [products, setProducts] = useState(PRODUCTS);
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [showToast, setShowToast] = useState(false);
  const toastTimeoutRef = useRef(null);

  // Repair Estimator Form States
  const [deviceType, setDeviceType] = useState('laptop');
  const [repairService, setRepairService] = useState('board');
  const [rushHandling, setRushHandling] = useState(false);
  const [backupData, setBackupData] = useState(false);
  const [customerEmail, setCustomerEmail] = useState('');
  const [bookedTicket, setBookedTicket] = useState(null);

  // Repair Status Tracker States
  const [trackingDb, setTrackingDb] = useState(INITIAL_TRACKING_DB);
  const [trackQuery, setTrackQuery] = useState('PF-8921');
  const [activeTicket, setActiveTicket] = useState('PF-8921');

  // Auth States
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ username: '', password: '' });

  // Load dynamic data from API on client-side mount
  useEffect(() => {
    const storedUser = localStorage.getItem('purefix_user');
    if (storedUser) {
      try { setCurrentUser(JSON.parse(storedUser)); } catch (e) {}
    }

    const fetchData = async () => {
      try {
        const res = await fetch('/api/db');
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
          setTrackingDb(data.tickets || {});
        }
      } catch (e) {
        console.error("Failed to load data from API:", e);
      }
    };
    fetchData();
  }, []);

  // Drawer modal ref
  const dialogRef = useRef(null);
  const closeCart = () => dialogRef.current?.close();

  // --- Cart Calculations ---
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const cartTax = cartSubtotal * 0.085;
  const cartTotal = cartSubtotal + cartTax;
  const totalCartQty = cart.reduce((sum, item) => sum + item.qty, 0);

  // --- Cost Estimator Calculation ---
  const baseCost = BASE_COSTS[repairService] || 0;
  let multiplier = 1.0;
  if (deviceType === 'computer') multiplier = 1.2;
  if (deviceType === 'gadget') multiplier = 0.8;

  let totalEstimate = baseCost * multiplier;
  if (rushHandling) totalEstimate += 50.0;
  if (backupData) totalEstimate += 30.0;

  // --- Tracker Calculation ---
  const currentTicketData = trackingDb[activeTicket.trim().toUpperCase()];
  const progressPercent = currentTicketData
    ? ((currentTicketData.step - 1) / 3) * 100
    : 0;

  // --- Auth Functions ---
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        localStorage.setItem('purefix_user', JSON.stringify(data.user));
        setShowAuthModal(false);
        setAuthForm({ username: '', password: '' });
      } else {
        alert(data.error || 'Authentication failed');
      }
    } catch (e) {
      alert("Network Error during authentication");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('purefix_user');
  };

  // --- Cart Functions ---
  const addToCart = (id, name, price, img) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === id);
      if (existing) {
        return prev.map(item => item.id === id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { id, name, price: parseFloat(price), img, qty: 1 }];
    });

    // Trigger toast notification
    setShowToast(true);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      setShowToast(false);
    }, 2500);
  };

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const removeCartItem = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckoutMockup = async () => {
    const newOrder = {
      items: cart,
      subtotal: cartSubtotal,
      tax: cartTax,
      total: cartTotal,
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
      if (res.ok) {
        const data = await res.json();
        alert(`Checkout simulation successful! Order ${data.order.id} successfully placed. You can view it in the Admin Panel.`);
        setCart([]);
        dialogRef.current?.close();
      } else {
        alert("Checkout failed: Server Error");
      }
    } catch (e) {
      alert("Checkout failed: Network Error");
    }
  };

  // --- Backdrop Click Dismiss ---
  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      const rect = dialogRef.current.getBoundingClientRect();
      const isInside = (
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width
      );
      if (!isInside) {
        dialogRef.current.close();
      }
    }
  };

  // --- Booking Form Submit ---
  const handleEstimatorSubmit = async (e) => {
    e.preventDefault();
    const ticketNumber = `PF-${Math.floor(1000 + Math.random() * 9000)}`;
    const deviceLabel = deviceType === 'laptop' ? 'Laptop' : deviceType === 'computer' ? 'Computer' : 'Gadget';

    const newTicket = {
      status: 'Diagnostics Queue',
      step: 1,
      logs: [
        { time: 'Just Now', text: `Diagnostic ticket issued for a ${deviceLabel}. Projected base cost: ৳${totalEstimate.toFixed(2)}.` },
        { time: 'Just Now', text: 'Online booking registered. Awaiting laboratory device arrival.' }
      ]
    };

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ticketNumber, ticket: newTicket })
      });
      if (res.ok) {
        setTrackingDb(prev => ({
          ...prev,
          [ticketNumber]: newTicket
        }));
        setBookedTicket(ticketNumber);
        setTrackQuery(ticketNumber);
      } else {
        alert("Failed to submit ticket: Server Error");
      }
    } catch (e) {
      alert("Failed to submit ticket: Network Error");
    }
  };

  const handleResetEstimator = () => {
    setDeviceType('laptop');
    setRepairService('board');
    setRushHandling(false);
    setBackupData(false);
    setCustomerEmail('');
    setBookedTicket(null);
  };

  // --- Tracking Query ---
  const handleTrackerQuerySubmit = () => {
    const normalized = trackQuery.trim().toUpperCase();
    if (trackingDb[normalized]) {
      setActiveTicket(normalized);
    } else {
      alert(`Ticket ID "${normalized}" was not found in our live repair database. Try PF-8921 or PF-4052.`);
    }
  };

  // Clean timeout on unmount
  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  // Filter products catalog
  const filteredProducts = activeCategory === 'all'
    ? products
    : products.filter(p => p.category === activeCategory);

  return (
    <>
      {/* Header Landmark */}
      <header className="main-header">
        <div className="header-container">
          <a href="#" className="brand-logo">
            <Image
              src="/assets/pure-logo.png"
              alt="Pure Fix High-Tech Logo"
              width={140}
              height={70}
              className="logo-img"
              priority
            />
          </a>

          <nav className="nav-links">
            <ul>
              <li><a href="#shop">Shop</a></li>
              <li><a href="#repair">Repair Estimator</a></li>
              <li><a href="#track">Live Tracker</a></li>
            </ul>
          </nav>

          <div className="header-actions">
            {currentUser ? (
              <div style={{ position: 'relative' }}>
                <button 
                  className="btn btn-secondary btn-sm" 
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '50px', padding: '0.4rem 1rem' }}
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  <span>{currentUser.username}</span>
                  <span style={{ fontSize: '0.6rem', opacity: 0.7 }}>▼</span>
                </button>
                
                {showUserMenu && (
                  <div className="glass-card" style={{ 
                    position: 'absolute', 
                    top: '130%', 
                    right: '0', 
                    width: '220px', 
                    padding: '0.5rem',
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '0.25rem',
                    zIndex: 200,
                    borderRadius: '12px'
                  }}>
                    <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--border-glass)', marginBottom: '0.25rem' }}>
                      <strong style={{ color: '#fff', fontSize: '1.05rem' }}>{currentUser.username}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{currentUser.role === 'admin' ? 'Administrator' : 'Client'}</div>
                    </div>
                    
                    {currentUser.role === 'admin' && (
                      <a href="/admin" className="dropdown-item" style={{ color: 'var(--accent-cyan)' }}>Admin Panel</a>
                    )}
                    <a href="#profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>Profile</a>
                    <a href="#orders" className="dropdown-item" onClick={() => setShowUserMenu(false)}>My Orders</a>
                    <a href="#repair" className="dropdown-item" onClick={() => setShowUserMenu(false)}>Repair Requests</a>
                    
                    <div style={{ height: '1px', background: 'var(--border-glass)', margin: '0.25rem 0' }}></div>
                    
                    <button 
                      className="dropdown-item" 
                      style={{ border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', color: '#ff2a5f', width: '100%' }} 
                      onClick={() => { handleLogout(); setShowUserMenu(false); }}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button 
                className="btn btn-primary btn-sm" 
                style={{ marginRight: '1rem', padding: '0.3rem 0.8rem', fontSize: '0.8rem' }} 
                onClick={() => setShowAuthModal(true)}
              >
                Login / Register
              </button>
            )}
            <button
              className="cart-trigger-btn"
              onClick={() => dialogRef.current?.showModal()}
              aria-label="Open Shopping Cart"
            >
              <svg className="cart-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <span className="cart-badge">{totalCartQty}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-bg-glow"></div>
          <div className="hero-container">
            <div className="hero-text-content">
              <div className="hero-tagline">STATE-OF-THE-ART HARDWARE</div>
              <h1>Pure Innovation <br /><span className="gradient-text">Pure Fix Solutions</span></h1>
              <p>We build elite, high-performance custom computers and curate the absolute finest modern gadgets. Encountered a system failure? Our expert technicians deliver microscopic board repairs with a live-tracking dashboard.</p>
              <div className="hero-buttons">
                <a href="#shop" className="btn btn-primary">Browse Catalog</a>
                <a href="#repair" className="btn btn-secondary">Book a Repair</a>
              </div>
            </div>
            <div className="hero-visual-content">
              <div className="hero-glass-card">
                <Image
                  src="/assets/hero_laptop.png"
                  alt="A sleek modern space-grey laptop showing an abstract neon screen"
                  width={500}
                  height={500}
                  priority
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Product Catalog Section */}
        <section id="shop" className="catalog-section">
          <div className="container">
            <div className="section-header">
              <h2>Premium Hardware & Gadgets</h2>
              <p>Handpicked, high-end electronics with industry-leading performance. Fully certified.</p>
            </div>

            {/* Filter navigation */}
            <div className="catalog-controls">
              <div className="filter-group">
                <button
                  className={`filter-btn ${activeCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  All Devices
                </button>
                <button
                  className={`filter-btn ${activeCategory === 'laptop' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('laptop')}
                >
                  Laptops
                </button>
                <button
                  className={`filter-btn ${activeCategory === 'computer' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('computer')}
                >
                  Computers
                </button>
                <button
                  className={`filter-btn ${activeCategory === 'gadget' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('gadget')}
                >
                  Gadgets
                </button>
              </div>
            </div>

            {/* Catalog Grid */}
            <div className="product-grid">
              {filteredProducts.map(p => (
                <article className="product-card" data-category={p.category} key={p.id}>
                  <div className="product-image-wrapper">
                    <Image src={p.img} alt={p.name} width={260} height={260} loading="lazy" />
                    <span className="product-category-tag">{p.category.toUpperCase()}</span>
                  </div>
                  <div className="product-details">
                    <h3>{p.name}</h3>
                    <p className="product-specs">{p.specs}</p>
                    <div className="product-footer">
                      <span className="product-price">৳{p.price}</span>
                      <button
                        type="button"
                        className="btn btn-add-cart"
                        onClick={() => addToCart(p.id, p.name, p.price, p.img)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Repair Section */}
        <section id="repair" className="repair-section">
          <div className="container">
            <div className="section-header">
              <h2>Microscopic Repair Services</h2>
              <p>No device is beyond saving. We specialize in logic board repairs, micro-soldering, and custom diagnostics.</p>
            </div>

            <div className="repair-grid">
              {/* Left Info Panel */}
              <div className="repair-info-panel">
                <div className="repair-banner-card">
                  <Image src="/assets/repair_tech.png" alt="Hardware repair workbench" width={560} height={560} loading="lazy" />
                </div>
              </div>

              {/* Right Interactive Pricing Estimator */}
              <div className="estimator-panel glass-card">
                <h3>Repair Cost Estimator & Booking</h3>
                <p className="panel-subtitle">Select your system variables below for an instant estimated price projection.</p>

                {!bookedTicket ? (
                  <form onSubmit={handleEstimatorSubmit}>
                    <div className="form-group">
                      <label htmlFor="device-type">Device Architecture</label>
                      <select
                        id="device-type"
                        value={deviceType}
                        onChange={(e) => setDeviceType(e.target.value)}
                        required
                      >
                        <option value="laptop">Laptop / MacBook</option>
                        <option value="computer">Desktop Computer / Workstation</option>
                        <option value="gadget">Gadgets (Earbuds, Smart Watches, Controllers)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="repair-service">Diagnostic & Repair Scope</label>
                      <select
                        id="repair-service"
                        value={repairService}
                        onChange={(e) => setRepairService(e.target.value)}
                        required
                      >
                        <option value="board">Logic Board Micro-Soldering (IC Fix, Liquid Clean)</option>
                        <option value="screen">Display Panel Screen & Digitisers Replacement</option>
                        <option value="battery">High-capacity Internal Battery Replacement</option>
                        <option value="tuneup">Full Diagnostics, Thermal Repasting & Cleaning</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="customer-email">Email Address</label>
                      <input
                        type="email"
                        id="customer-email"
                        placeholder="name@domain.com"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        required
                        autoComplete="email"
                      />
                    </div>

                    <button type="submit" className="btn btn-primary btn-block">Confirm Booking & Get Ticket</button>
                  </form>
                ) : (
                  <div className="booking-success">
                    <div className="success-icon">✓</div>
                    <h4>Repair Service Booked!</h4>
                    <p>Your repair order has been registered under ticket number:</p>
                    <div className="ticket-badge">{bookedTicket}</div>
                    <p className="success-instructions">Please ship your device to our service workshop using this ticket code. You can track your repair progress live below using this number!</p>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleResetEstimator}
                    >
                      New Estimate
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Live Repair Tracker */}
        <section id="track" className="tracker-section">
          <div className="container">
            <div className="section-header">
              <h2>Live Repair Tracking</h2>
              <p>Enter your repair ticket code below to monitor your device's laboratory progress in real-time.</p>
            </div>

            <div className="tracker-container glass-card">
              <div className="tracker-search-bar">
                <input
                  type="text"
                  placeholder="e.g. PF-8921"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleTrackerQuerySubmit()}
                  autoComplete="off"
                />
                <button type="button" className="btn btn-primary" onClick={handleTrackerQuerySubmit}>Query Status</button>
              </div>

              {currentTicketData ? (
                <div className="tracker-visualizer-wrapper">
                  <div className="tracker-ticket-header">
                    <h3>Ticket Status: <span>{activeTicket.toUpperCase()}</span></h3>
                    <span className="status-indicator-tag">{currentTicketData.status}</span>
                  </div>

                  {/* Progress Steps Visualizer */}
                  <div className="progress-steps-container">
                    <div className="step-line">
                      <div className="step-progress-fill" style={{ width: `${progressPercent}%` }}></div>
                    </div>

                    <div className={`progress-step ${currentTicketData.step > 1 ? 'complete' : ''} ${currentTicketData.step === 1 ? 'active' : ''}`}>
                      <div className="step-number">1</div>
                      <div className="step-title">Diagnostics</div>
                      <div className="step-desc">Micro-testing components</div>
                    </div>

                    <div className={`progress-step ${currentTicketData.step > 2 ? 'complete' : ''} ${currentTicketData.step === 2 ? 'active' : ''}`}>
                      <div className="step-number">2</div>
                      <div className="step-title">In Repair</div>
                      <div className="step-desc">Logic board soldering</div>
                    </div>

                    <div className={`progress-step ${currentTicketData.step > 3 ? 'complete' : ''} ${currentTicketData.step === 3 ? 'active' : ''}`}>
                      <div className="step-number">3</div>
                      <div className="step-title">Quality Testing</div>
                      <div className="step-desc">Thermal load tests</div>
                    </div>

                    <div className={`progress-step ${currentTicketData.step >= 4 ? 'complete' : ''} ${currentTicketData.step === 4 ? 'active' : ''}`}>
                      <div className="step-number">4</div>
                      <div className="step-title">Ready for Pickup</div>
                      <div className="step-desc">Packed with certifications</div>
                    </div>
                  </div>

                  <div className="tracker-updates-log">
                    <h4>System Activity Log</h4>
                    <ul>
                      {currentTicketData.logs.map((log, i) => (
                        <li key={i}>
                          <span className="log-time">{log.time}</span> {log.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="tracker-visualizer-wrapper text-center">
                  <p>Please query a valid ticket code to view details.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Auth Modal Overlay */}
      {showAuthModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={(e) => { if(e.target === e.currentTarget) setShowAuthModal(false); }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-headings)' }}>{authMode === 'login' ? 'System Access' : 'Register Account'}</h3>
              <button style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }} onClick={() => setShowAuthModal(false)}>✕</button>
            </div>
            
            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>Username</label>
                <input 
                  type="text" 
                  required 
                  value={authForm.username} 
                  onChange={e => setAuthForm({...authForm, username: e.target.value})} 
                  placeholder="Enter username"
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  required 
                  value={authForm.password} 
                  onChange={e => setAuthForm({...authForm, password: e.target.value})} 
                  placeholder="Enter password"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '1rem' }}>
                {authMode === 'login' ? 'Authenticate' : 'Create Account'}
              </button>
            </form>
            
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <button 
                type="button" 
                style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              >
                {authMode === 'login' ? "Don't have an account? Register Here" : "Already have an account? Login Here"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Cart Dialog Overlay */}
      <dialog
        ref={dialogRef}
        id="cart-drawer"
        closedby="any"
        onClick={handleBackdropClick}
        aria-labelledby="cart-title"
      >
        <div className="cart-drawer-header">
          <h2 id="cart-title">Your Cart</h2>
          <button className="close-drawer-btn" onClick={closeCart} aria-label="Close Shopping Cart">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="cart-empty-state">
            <svg className="empty-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <p>Your shopping cart is currently empty.</p>
            <button className="btn btn-secondary btn-sm" onClick={closeCart}>Discover Gear</button>
          </div>
        ) : (
          <div className="cart-items-wrapper">
            <div className="cart-items-list">
              {cart.map(item => (
                <div className="cart-item-card" key={item.id}>
                  <img src={item.img} alt={item.name} />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <span className="item-price">৳{(item.price * item.qty).toFixed(2)}</span>
                  </div>
                  <div className="cart-qty-controls">
                    <button type="button" className="qty-btn" onClick={() => updateCartQty(item.id, -1)}>−</button>
                    <span className="qty-val">{item.qty}</span>
                    <button type="button" className="qty-btn" onClick={() => updateCartQty(item.id, 1)}>+</button>
                  </div>
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeCartItem(item.id)}
                    aria-label="Remove item"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary-box">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>৳{cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Est. Sales Tax (8.5%)</span>
                <span>৳{cartTax.toFixed(2)}</span>
              </div>
              <div className="summary-total-row">
                <span>Total</span>
                <span>৳{cartTotal.toFixed(2)}</span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-block checkout-btn"
                onClick={handleCheckoutMockup}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Popover Added Confirmation Toast */}
      <div id="cart-toast" className={showToast ? ":popover-open" : ""}>
        <div className="toast-content">
          <span className="toast-check">✓</span>
          <span>Added to Shopping Cart!</span>
        </div>
      </div>

      {/* Global Footer */}
      <footer className="main-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#" className="brand-logo">
                <Image src="/assets/pure-logo.png" alt="Pure Fix Logo" width={160} height={40} className="logo-img" />
              </a>
              <p>Premium modern devices & laboratory-grade repair services. We fix what others write off.</p>
            </div>
            <div className="footer-hours">
              <h4>Laboratory Hours</h4>
              <p>Monday - Friday: 09:00 AM - 07:00 PM</p>
              <p>Saturday: 10:00 AM - 04:00 PM</p>
              <p>Sunday: Closed (Remote Diagnostics Only)</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Pure Fix Hardware Lab. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
