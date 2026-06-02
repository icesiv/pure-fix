'use client';

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./admin.module.css";

// Storefront default fallbacks to seed data
const DEFAULT_PRODUCTS = [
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

const DEFAULT_TICKETS = {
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

export default function AdminPanel() {
  const [isClient, setIsClient] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  // Core Dynamic Database States
  const [products, setProducts] = useState([]);
  const [tickets, setTickets] = useState({});
  const [orders, setOrders] = useState([]);

  // Product Modals & UI States
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    id: "",
    name: "",
    price: "",
    category: "laptop",
    specs: "",
    img: "/assets/hero_laptop.png"
  });

  // Repair Operations States
  const [selectedTicketId, setSelectedTicketId] = useState("");
  const [newLogText, setNewLogText] = useState("");
  const [customStatusText, setCustomStatusText] = useState("");

  // Fetch data from API safely
  useEffect(() => {
    setIsClient(true);
    
    // Check Auth Role First
    const storedUser = localStorage.getItem('purefix_user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user && user.role === 'admin') {
          setIsAdmin(true);
        }
      } catch (e) {}
    }

    const fetchData = async () => {
      try {
        const res = await fetch('/api/db');
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
          setTickets(data.tickets || {});
          setOrders(data.orders || []);

          const ticketKeys = Object.keys(data.tickets || {});
          if (ticketKeys.length > 0) {
            setSelectedTicketId(ticketKeys[0]);
            setCustomStatusText(data.tickets[ticketKeys[0]].status);
          }
        }
      } catch (e) {
        console.error("Failed to load admin data from API:", e);
      }
    };
    fetchData();
  }, []);

  // Update selected ticket data when ticket selection changes
  useEffect(() => {
    if (selectedTicketId && tickets[selectedTicketId]) {
      setCustomStatusText(tickets[selectedTicketId].status);
    }
  }, [selectedTicketId, tickets]);

  // API Integration acts as persistence

  // --- Product Management Actions ---
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setProductForm({
      id: "pf-" + Math.floor(1000 + Math.random() * 9000),
      name: "",
      price: "",
      category: "laptop",
      specs: "",
      img: "/assets/hero_laptop.png"
    });
    setShowProductModal(true);
  };

  const handleOpenEditModal = (p) => {
    setEditingProduct(p);
    setProductForm({ ...p });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const formattedPrice = parseFloat(productForm.price) || 0;
    const finalForm = { ...productForm, price: formattedPrice };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalForm)
      });
      if (res.ok) {
        const data = await res.json();
        let updatedProducts;
        if (editingProduct) {
          updatedProducts = products.map(p => p.id === editingProduct.id ? data.product : p);
        } else {
          updatedProducts = [...products, data.product];
        }
        setProducts(updatedProducts);
        setShowProductModal(false);
      }
    } catch (e) {
      alert("Failed to save product.");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
        if (res.ok) {
          setProducts(products.filter(p => p.id !== id));
        }
      } catch (e) {
        alert("Failed to delete product.");
      }
    }
  };

  // --- Repair Ticket Actions ---
  const handleUpdateTicketStep = async (step) => {
    if (!selectedTicketId || !tickets[selectedTicketId]) return;

    let defaultStatus = tickets[selectedTicketId].status;
    if (step === 1) defaultStatus = "Under Diagnostics";
    if (step === 2) defaultStatus = "Active Repair";
    if (step === 3) defaultStatus = "Quality Testing";
    if (step === 4) defaultStatus = "Ready for Pickup";

    const updatedTicket = {
      ...tickets[selectedTicketId],
      step,
      status: defaultStatus
    };

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedTicketId, ticket: updatedTicket })
      });
      if (res.ok) {
        setTickets(prev => ({ ...prev, [selectedTicketId]: updatedTicket }));
      }
    } catch (e) {}
  };

  const handleUpdateStatusText = async () => {
    if (!selectedTicketId || !tickets[selectedTicketId]) return;
    const updatedTicket = {
      ...tickets[selectedTicketId],
      status: customStatusText
    };

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedTicketId, ticket: updatedTicket })
      });
      if (res.ok) {
        setTickets(prev => ({ ...prev, [selectedTicketId]: updatedTicket }));
        alert(`Ticket ${selectedTicketId} status updated to: "${customStatusText}"`);
      }
    } catch (e) {}
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    if (!newLogText.trim() || !selectedTicketId) return;

    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ", Today";
    const newLogItem = { time: timeString, text: newLogText };
    const updatedTicket = {
      ...tickets[selectedTicketId],
      logs: [newLogItem, ...tickets[selectedTicketId].logs]
    };

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedTicketId, ticket: updatedTicket })
      });
      if (res.ok) {
        setTickets(prev => ({ ...prev, [selectedTicketId]: updatedTicket }));
        setNewLogText("");
      }
    } catch (e) {}
  };

  // --- Order Fulfillment Actions ---
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const orderToUpdate = orders.find(o => o.id === orderId);
    if (!orderToUpdate) return;
    
    const updatedOrder = { ...orderToUpdate, status: newStatus };
    
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedOrder)
      });
      if (res.ok) {
        setOrders(orders.map(ord => ord.id === orderId ? updatedOrder : ord));
      }
    } catch(e) {}
  };

  // Prevent loading states during server rendering
  if (!isClient) {
    return (
      <div style={{ background: "#070913", minHeight: "100vh", display: "grid", placeContent: "center", color: "#fff" }}>
        <p>Loading Pure Fix Command Center...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ background: "#070913", minHeight: "100vh", display: "grid", placeContent: "center", color: "#fff", textAlign: "center" }}>
        <div style={{ maxWidth: '500px', margin: '0 auto', padding: '3rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', backdropFilter: 'blur(10px)' }}>
          <h1 style={{ color: "#ff2a5f", fontSize: "2.5rem", marginBottom: "1rem", fontFamily: 'var(--font-headings)' }}>Access Denied</h1>
          <p style={{ fontSize: "1.1rem", color: "var(--text-secondary)", marginBottom: "2rem", lineHeight: 1.6 }}>This area is strictly restricted to Pure Fix technical staff and administrators.</p>
          <Link href="/" style={{ display: "inline-block", background: "var(--accent-cyan)", color: "#000", padding: "0.8rem 1.5rem", borderRadius: "4px", textDecoration: "none", fontWeight: "bold" }}>Return to Storefront</Link>
        </div>
      </div>
    );
  }

  // Helper values for Dashboard tab
  const totalRevenue = orders.reduce((sum, ord) => sum + ord.total, 0);
  const activeRepairsCount = Object.values(tickets).filter(t => t.step < 4).length;
  const recentOrders = orders.slice(0, 5);
  const activeTicketsArray = Object.entries(tickets).filter(([_, t]) => t.step < 4).slice(0, 5);

  return (
    <div className={styles.adminContainer}>
      {/* Sidebar Landmark */}
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <Image
            src="/assets/pure-logo.png"
            alt="Pure Fix Logo"
            width={160}
            height={40}
            className={styles.brandLogo}
          />
        </div>

        <nav className={styles.navMenu}>
          <button
            className={`${styles.navButton} ${activeTab === "dashboard" ? styles.navButtonActive : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            <svg style={{ width: 18, height: 18 }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            Command Dashboard
          </button>
          <button
            className={`${styles.navButton} ${activeTab === "products" ? styles.navButtonActive : ""}`}
            onClick={() => setActiveTab("products")}
          >
            <svg style={{ width: 18, height: 18 }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            Product Catalog
          </button>
          <button
            className={`${styles.navButton} ${activeTab === "tickets" ? styles.navButtonActive : ""}`}
            onClick={() => setActiveTab("tickets")}
          >
            <svg style={{ width: 18, height: 18 }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            Repair Tickets
          </button>
          <button
            className={`${styles.navButton} ${activeTab === "orders" ? styles.navButtonActive : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            <svg style={{ width: 18, height: 18 }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            Customer Orders
          </button>
        </nav>

        <Link href="/" className={styles.backBtn}>
          <svg style={{ width: 16, height: 16 }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Storefront
        </Link>
      </aside>

      {/* Main Content Landmark */}
      <main className={styles.mainPanel}>
        {/* TAB 1: DASHBOARD OVERVIEW */}
        {activeTab === "dashboard" && (
          <div>
            <div className={styles.panelHeader}>
              <div>
                <h2>Command Dashboard</h2>
                <p>Real-time laboratory metrics and activity logs.</p>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className={styles.metricsGrid}>
              <div className={`${styles.metricCard} ${styles.metricCardCyan}`}>
                <div className={styles.metricLabel}>Total Shop Revenue</div>
                <div className={styles.metricValue}>৳{totalRevenue.toFixed(2)}</div>
              </div>
              <div className={`${styles.metricCard} ${styles.metricCardViolet}`}>
                <div className={styles.metricLabel}>Active Repairs</div>
                <div className={styles.metricValue}>{activeRepairsCount}</div>
              </div>
              <div className={`${styles.metricCard} ${styles.metricCardMagenta}`}>
                <div className={styles.metricLabel}>Catalog Products</div>
                <div className={styles.metricValue}>{products.length}</div>
              </div>
              <div className={`${styles.metricCard} ${styles.metricCardCyan}`}>
                <div className={styles.metricLabel}>Simulated Orders</div>
                <div className={styles.metricValue}>{orders.length}</div>
              </div>
            </div>

            {/* Live snap sections */}
            <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "2rem" }}>
              <section className={styles.glassPanel}>
                <div className={styles.panelSubHeader}>
                  <h3>Latest Orders</h3>
                </div>
                <div className={styles.tableWrapper}>
                  {recentOrders.length === 0 ? (
                    <p style={{ color: "var(--text-secondary)" }}>No orders placed yet. Check out from the shopping cart!</p>
                  ) : (
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map(ord => (
                          <tr key={ord.id}>
                            <td style={{ fontFamily: "monospace", fontWeight: "bold" }}>{ord.id}</td>
                            <td>৳{ord.total.toFixed(2)}</td>
                            <td>
                              <span className={`${styles.badge} ${ord.status === 'Pending' ? styles.badgePending :
                                ord.status === 'Processing' ? styles.badgeProcessing :
                                  styles.badgeSuccess
                                }`}>{ord.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>

              <section className={styles.glassPanel}>
                <div className={styles.panelSubHeader}>
                  <h3>Active Diagnostic Tickets</h3>
                </div>
                <div className={styles.tableWrapper}>
                  {activeTicketsArray.length === 0 ? (
                    <p style={{ color: "var(--text-secondary)" }}>No active repairs in diagnostics queue.</p>
                  ) : (
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Ticket ID</th>
                          <th>Progress</th>
                          <th>Stage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeTicketsArray.map(([id, tk]) => (
                          <tr key={id}>
                            <td style={{ fontFamily: "monospace", fontWeight: "bold" }}>{id}</td>
                            <td>
                              <span style={{ fontSize: "0.85rem", color: "var(--accent-cyan)", fontWeight: "bold" }}>Step {tk.step}/4</span>
                            </td>
                            <td>
                              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{tk.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCT MANAGER */}
        {activeTab === "products" && (
          <div>
            <div className={styles.panelHeader}>
              <div>
                <h2>Product Catalog</h2>
                <p>Create, update, or decommission premium devices listed in the storefront.</p>
              </div>
              <button className={styles.actionBtnPlus} onClick={handleOpenAddModal}>
                <svg style={{ width: 16, height: 16 }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Add Premium Device
              </button>
            </div>

            <section className={styles.glassPanel}>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Device Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Specs</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id}>
                        <td>
                          <img src={p.img} alt={p.name} className={styles.tableProductImg} />
                        </td>
                        <td style={{ fontWeight: 600 }}>{p.name}</td>
                        <td>
                          <span className={styles.badge} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }}>
                            {p.category.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ fontWeight: "bold", color: "var(--accent-cyan)" }}>৳{p.price.toFixed(2)}</td>
                        <td style={{ fontSize: "0.8rem", color: "var(--text-secondary)", maxInlineSize: "280px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {p.specs}
                        </td>
                        <td>
                          <div className={styles.btnGroup} style={{ justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              className={`${styles.actionBtn} ${styles.actionBtnEdit}`}
                              onClick={() => handleOpenEditModal(p)}
                              title="Edit product details"
                            >
                              ✕
                            </button>
                            <button
                              type="button"
                              className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
                              onClick={() => handleDeleteProduct(p.id)}
                              title="Delete product"
                            >
                              🗑
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Controlled Product Dialog Modal */}
            {showProductModal && (
              <div className={styles.dialogBackdrop}>
                <div className={styles.dialogCard}>
                  <div className={styles.dialogHeader}>
                    <h3>{editingProduct ? "Edit Hardware Specs" : "Add Hardware Device"}</h3>
                    <button className={styles.closeBtn} onClick={() => setShowProductModal(false)}>✕</button>
                  </div>
                  <form onSubmit={handleSaveProduct}>
                    <div className={styles.formGroup}>
                      <label htmlFor="prod-name">Hardware Title</label>
                      <input
                        type="text"
                        id="prod-name"
                        required
                        className={styles.formInput}
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="e.g. AeroBook Pro 16"
                      />
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.formGroup}>
                        <label htmlFor="prod-price">Retail Price (৳)</label>
                        <input
                          type="number"
                          id="prod-price"
                          step="0.01"
                          required
                          className={styles.formInput}
                          value={productForm.price}
                          onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                          placeholder="e.g. 1899.99"
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label htmlFor="prod-cat">Catalog Category</label>
                        <select
                          id="prod-cat"
                          className={styles.formSelect}
                          value={productForm.category}
                          onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                        >
                          <option value="laptop">Laptops / MacBooks</option>
                          <option value="computer">Custom PCs / Towers</option>
                          <option value="gadget">Gadgets / Peripherals</option>
                        </select>
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <label htmlFor="prod-img">Display Asset Path / URL</label>
                      <select
                        id="prod-img"
                        className={styles.formSelect}
                        value={productForm.img}
                        onChange={(e) => setProductForm({ ...productForm, img: e.target.value })}
                      >
                        <option value="/assets/hero_laptop.png">Sleek Laptop Asset (/assets/hero_laptop.png)</option>
                        <option value="/assets/apex_rig.png">Futuristic PC Asset (/assets/apex_rig.png)</option>
                        <option value="/assets/neurobuds.png">Smart Earbuds Asset (/assets/neurobuds.png)</option>
                      </select>
                    </div>

                    <div className={styles.formGroup}>
                      <label htmlFor="prod-specs">Technical Specifications</label>
                      <textarea
                        id="prod-specs"
                        required
                        className={styles.formTextarea}
                        value={productForm.specs}
                        onChange={(e) => setProductForm({ ...productForm, specs: e.target.value })}
                        placeholder="e.g. Intel Core Ultra 7 / 32GB RAM / 1TB SSD / OLED Screen"
                      />
                    </div>

                    <button type="submit" className={styles.submitBtn}>
                      {editingProduct ? "Save Calibration" : "Initialize Device catalog"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REPAIR TICKETS MANAGER */}
        {activeTab === "tickets" && (
          <div>
            <div className={styles.panelHeader}>
              <div>
                <h2>Diagnostics Laboratory Manager</h2>
                <p>Manage micro-soldering status, progress steps, and timeline update logs.</p>
              </div>
            </div>

            <div className={styles.ticketManagerWrapper}>
              {/* Left Column: Tickets list */}
              <section className={styles.glassPanel} style={{ padding: "1.5rem" }}>
                <div className={styles.panelSubHeader}>
                  <h3>Active Service Orders</h3>
                </div>
                <div className={styles.ticketList}>
                  {Object.entries(tickets).map(([id, t]) => (
                    <article
                      key={id}
                      className={`${styles.ticketListItem} ${selectedTicketId === id ? styles.ticketListItemActive : ""}`}
                      onClick={() => setSelectedTicketId(id)}
                    >
                      <div className={styles.ticketListHeader}>
                        <span className={styles.ticketCode}>{id}</span>
                        <span className={styles.badge} style={{ fontSize: "0.7rem", padding: "0.15rem 0.4rem", background: t.step === 4 ? "rgba(0, 242, 254, 0.05)" : "rgba(255,255,255,0.02)" }}>
                          Step {t.step}/4
                        </span>
                      </div>
                      <div className={styles.ticketListItemStatus}>{t.status}</div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Right Column: Active Ticket detail controls */}
              {selectedTicketId && tickets[selectedTicketId] ? (
                <section className={`${styles.glassPanel} ${styles.ticketDetails}`} style={{ margin: 0 }}>
                  <div className={styles.panelSubHeader} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <h3 style={{ fontSize: "1.5rem" }}>Active Repair Ticket: <span style={{ color: "var(--accent-cyan)" }}>{selectedTicketId}</span></h3>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.2rem" }}>Modify steps and feed real-time sensor updates to client.</p>
                    </div>
                  </div>

                  {/* Dynamic Step progress node picker */}
                  <div className={styles.stepIndicator}>
                    <div className={styles.stepLine}>
                      <div
                        className={styles.stepLineFill}
                        style={{ width: `${((tickets[selectedTicketId].step - 1) / 3) * 100}%` }}
                      ></div>
                    </div>
                    {[1, 2, 3, 4].map((step) => {
                      const isActive = tickets[selectedTicketId].step === step;
                      const isComplete = tickets[selectedTicketId].step > step;
                      return (
                        <button
                          key={step}
                          type="button"
                          className={`${styles.stepNode} ${isActive ? styles.stepNodeActive : ""} ${isComplete ? styles.stepNodeComplete : ""}`}
                          onClick={() => handleUpdateTicketStep(step)}
                          title={`Transition ticket to Step ${step}`}
                        >
                          {step}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem", marginTop: "2.5rem" }}>
                    {/* Status updater field */}
                    <div style={{ borderBottom: "1px dashed rgba(255,255,255,0.05)", paddingBottom: "1.5rem" }}>
                      <label htmlFor="custom-status" style={{ display: "block", fontFamily: "var(--font-headings)", fontWeight: "600", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.5rem", textTransform: "uppercase" }}>
                        Lab Status Label
                      </label>
                      <div style={{ display: "flex", gap: "1rem" }}>
                        <input
                          type="text"
                          id="custom-status"
                          className={styles.formInput}
                          value={customStatusText}
                          onChange={(e) => setCustomStatusText(e.target.value)}
                          placeholder="e.g. Under microscope testing..."
                        />
                        <button
                          type="button"
                          className={styles.actionBtnPlus}
                          onClick={handleUpdateStatusText}
                          style={{ flexShrink: 0, paddingInline: "1.5rem" }}
                        >
                          Update status
                        </button>
                      </div>
                    </div>

                    {/* Timeline Activity Log generator */}
                    <div>
                      <form onSubmit={handleAddLog}>
                        <label htmlFor="new-log" style={{ display: "block", fontFamily: "var(--font-headings)", fontWeight: "600", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.5rem", textTransform: "uppercase" }}>
                          Add Laboratory Activity Log Entry
                        </label>
                        <div className={styles.logInputBox}>
                          <input
                            type="text"
                            id="new-log"
                            required
                            className={styles.formInput}
                            placeholder="e.g. IC chip alignment complete. Reflowing board..."
                            value={newLogText}
                            onChange={(e) => setNewLogText(e.target.value)}
                          />
                          <button type="submit" className={styles.submitBtn}>
                            Add entry
                          </button>
                        </div>
                      </form>

                      {/* Log history list */}
                      <h4 style={{ fontFamily: "var(--font-headings)", fontSize: "0.95rem", color: "#fff", marginBottom: "1rem", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "0.5rem" }}>
                        Timeline History Log
                      </h4>
                      <div className={styles.activityTimeline}>
                        {tickets[selectedTicketId].logs.map((log, index) => (
                          <div key={index} className={styles.activityLogItem}>
                            <span className={styles.activityLogTime}>{log.time}</span>
                            <span className={styles.activityLogText}>{log.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              ) : (
                <section className={styles.glassPanel} style={{ display: "grid", placeContent: "center", color: "var(--text-secondary)", margin: 0 }}>
                  <p>Select a service ticket on the left to edit specs.</p>
                </section>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: CUSTOMER ORDERS LIST */}
        {activeTab === "orders" && (
          <div>
            <div className={styles.panelHeader}>
              <div>
                <h2>Customer Checkout Log</h2>
                <p>Simulated checkout orders placed by customer transactions.</p>
              </div>
            </div>

            <section className={styles.glassPanel}>
              {orders.length === 0 ? (
                <div style={{ textAlignment: "center", padding: "2rem", color: "var(--text-secondary)" }}>
                  <p>No transactions registered yet.</p>
                  <p style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>Go to the store front, add premium gadgets/hardware to your cart, and proceed to checkout to populate this database!</p>
                </div>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Created At</th>
                        <th>Purchased Hardware Items</th>
                        <th>Invoice Subtotal</th>
                        <th>Fulfillment Stage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(ord => (
                        <tr key={ord.id}>
                          <td style={{ fontFamily: "monospace", fontWeight: "bold", fontSize: "0.9rem" }}>{ord.id}</td>
                          <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{ord.createdAt}</td>
                          <td>
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                              {ord.items.map(item => (
                                <div key={item.id} style={{ fontSize: "0.8rem", color: "var(--text-primary)" }}>
                                  • {item.name} <span style={{ color: "var(--text-secondary)" }}>(x{item.qty})</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td style={{ fontWeight: "bold", color: "var(--accent-cyan)" }}>৳{ord.total.toFixed(2)}</td>
                          <td>
                            <select
                              value={ord.status}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                              className={styles.formSelect}
                              style={{ width: "130px", fontSize: "0.8rem", padding: "0.4rem 0.6rem" }}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
