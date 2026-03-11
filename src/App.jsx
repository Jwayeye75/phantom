import React, { useState, useEffect, useRef, useCallback, forwardRef } from "react";

// ── DATA ──────────────────────────────────────────────────────────
const CARS = [
  { id: "lamborghini-huracan", brand: "Lamborghini", name: "Huracán EVO", category: "Supercar", views: "284k", likes: "12.4k", author: "phantom_studio", sketchfabId: "6cd5d6d7d9154c8dae7b40c77fee4571", specs: { Engine: "5.2L V10", Power: "640 HP", "0–100": "2.9s", Top: "325 km/h" }, desc: "The Lamborghini Huracán EVO represents the next evolution of the iconic V10-powered supercar, blending track-derived aerodynamics with everyday usability." },
  { id: "ferrari-488", brand: "Ferrari", name: "488 GTB", category: "Supercar", views: "391k", likes: "18.2k", author: "veloce_models", sketchfabId: "b9de5b7a36124fb295c9e0b8b44d3e4c", specs: { Engine: "3.9L V8", Power: "660 HP", "0–100": "3.0s", Top: "330 km/h" }, desc: "The Ferrari 488 GTB introduced a twin-turbocharged V8 mid-engine masterpiece combining raw power with Italian elegance." },
  { id: "bugatti-chiron", brand: "Bugatti", name: "Chiron Super Sport", category: "Hypercar", views: "512k", likes: "31.8k", author: "hypercar_vault", sketchfabId: "b109db96fe8047bba075b4e3c00b9bce", specs: { Engine: "8.0L W16", Power: "1578 HP", "0–100": "2.4s", Top: "440 km/h" }, desc: "The Bugatti Chiron Super Sport is the absolute pinnacle of automotive engineering — a 1,578 hp hypercar that defies physics." },
  { id: "porsche-gt3", brand: "Porsche", name: "911 GT3 RS", category: "Sports", views: "178k", likes: "9.1k", author: "apex_renders", sketchfabId: "aed56d0c7ca844fd8ef99b2af0519b0e", specs: { Engine: "4.0L Flat-6", Power: "525 HP", "0–100": "3.2s", Top: "296 km/h" }, desc: "Track-focused to the extreme, the 911 GT3 RS breathes motorsport DNA through every component." },
  { id: "mclaren-720s", brand: "McLaren", name: "720S Spider", category: "Supercar", views: "203k", likes: "11.3k", author: "carbon_lab", sketchfabId: "7ab8e40c0e6f43b9ab96b78c8dda5a49", specs: { Engine: "4.0L V8", Power: "720 HP", "0–100": "2.9s", Top: "341 km/h" }, desc: "The McLaren 720S Spider fuses open-air exhilaration with Longtail-inspired aerodynamics." },
  { id: "ford-mustang", brand: "Ford", name: "Shelby GT500", category: "Muscle", views: "156k", likes: "8.7k", author: "detroit_iron", sketchfabId: "c3bada354fe342dfb749f9d99bdab3db", specs: { Engine: "5.2L V8", Power: "760 HP", "0–100": "3.3s", Top: "290 km/h" }, desc: "The most powerful street-legal Ford ever built — 760 supercharged horses honouring five decades of Mustang legend." },
  { id: "tesla-plaid", brand: "Tesla", name: "Model S Plaid", category: "Electric", views: "267k", likes: "14.9k", author: "ev_grid", sketchfabId: "05f2b8f8f8f84b3e8b7a5c3f2e1d9c6b", specs: { Engine: "3× Electric", Power: "1020 HP", "0–100": "2.1s", Top: "322 km/h" }, desc: "The Tesla Model S Plaid shatters the concept of what an electric vehicle can be — three motors, ludicrous acceleration." },
  { id: "bmw-m4", brand: "BMW", name: "M4 Competition", category: "Sports", views: "134k", likes: "7.2k", author: "bavarian_art", sketchfabId: "8b06f27a2c794cd4a18f9f14fa0d9a4c", specs: { Engine: "3.0L I6", Power: "503 HP", "0–100": "3.5s", Top: "290 km/h" }, desc: "The BMW M4 Competition is the ultimate expression of the 4 Series — 503 hp of twin-turbocharged fury." },
  { id: "audi-r8", brand: "Audi", name: "R8 V10 Performance", category: "Supercar", views: "189k", likes: "10.5k", author: "ingolstadt_vr", sketchfabId: "a5f27d2f7f5c40e9a81dd49ce9c0b09e", specs: { Engine: "5.2L V10", Power: "620 HP", "0–100": "3.1s", Top: "331 km/h" }, desc: "The Audi R8 V10 Performance is a naturally-aspirated screamer that hits 8,700 RPM with a spine-tingling wail." },
];

const CATEGORIES = ["All", "Supercar", "Hypercar", "Sports", "Muscle", "Electric"];
const HERO_CAR = CARS[1]; // Changed to Ferrari 488 GTB for Hero
const SF_API_KEY = "32b42411aaec4e8084bdc567fe386ecd";

// ── SKETCHFAB VIEWER API LOADER ──────────────────────────────────
const SF_SCRIPT_URL = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";
let sfScriptLoaded = false;
function loadSketchfabScript() {
  return new Promise((resolve) => {
    if (sfScriptLoaded || window.Sketchfab) { sfScriptLoaded = true; resolve(); return; }
    const s = document.createElement("script");
    s.src = SF_SCRIPT_URL;
    s.onload = () => { sfScriptLoaded = true; resolve(); };
    document.head.appendChild(s);
  });
}

// ── SKETCHFAB VIEWER COMPONENT ────────────────────────────────────
function SketchfabViewer({ uid, style, interactive = false, transparent = 0 }) {
  const iframeRef = useRef(null);
  const apiRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    loadSketchfabScript().then(() => {
      if (cancelled || !iframeRef.current || !window.Sketchfab) return;
      // Fixed: The Sketchfab constructor requires the version string as the first argument!
      const client = new window.Sketchfab("1.12.1", iframeRef.current);
      // Simplify initialization to prevent errors with public models
      client.init(uid, {
        success: (api) => { if (!cancelled) { apiRef.current = api; api.start(); console.log("Viewer started for", uid); } },
        error: (err) => { console.error("Sketchfab API Error:", err); },
        autostart: 1,
        preload: 1,
        ui_controls: interactive ? 1 : 0,
        ui_fullscreen: interactive ? 1 : 0,
        dnt: 1,
        transparent: transparent
      });
    });
    return () => { cancelled = true; };
  }, [uid, interactive, transparent]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
      <iframe 
        ref={iframeRef} 
        title="3D Viewer" 
        allow="autoplay; fullscreen; xr-spatial-tracking" 
        allowFullScreen 
        style={{ border: "none", width: "100%", height: "100%", position: "absolute", inset: 0 }} 
      />
    </div>
  );
}

// ── ICONS ──────────────────────────────────────────────────────────
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const EyeIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
  </svg>
);
const HeartIcon = ({ filled }) => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const RotateIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20" />
  </svg>
);
const LockIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

// ── LOGO COMPONENT ────────────────────────────────────────────────
function Logo({ size = 28, invert = false }) {
  // Logo is white on transparent, so if invert=true on a white bg, it turns black.
  return <img src="/logo.png" alt="PhantomGrid" style={{ width: size, height: size, objectFit: "contain", filter: invert ? "invert(1)" : "none" }} />;
}

// ── FONTS & GLOBAL STYLES ─────────────────────────────────────────
const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=Syne+Mono&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&family=Inter:wght@300;400;500;600;700&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body, #root { background: #fafafa; color: #111; }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: #f0f0f0; }
    ::-webkit-scrollbar-thumb { background: #bbb; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #999; }
    iframe { border: none; display: block; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
    @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
    @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
    .fade-up-1 { opacity:0; animation: fadeUp 0.6s 0.1s ease forwards; }
    .fade-up-2 { opacity:0; animation: fadeUp 0.6s 0.25s ease forwards; }
    .fade-up-3 { opacity:0; animation: fadeUp 0.6s 0.4s ease forwards; }
    .fade-up-4 { opacity:0; animation: fadeUp 0.6s 0.55s ease forwards; }
    .fade-up-5 { opacity:0; animation: fadeUp 0.6s 0.7s ease forwards; }
    .card-hover { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important; }
    .card-hover:hover { background: #fff !important; border-color: #ddd !important; transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.06); }
    .card-hover:hover .card-overlay { opacity: 1 !important; }
    .nav-link { transition: color 0.2s, opacity 0.2s !important; }
    .nav-link:hover { color: #000 !important; opacity: 1 !important; }
    .chip-btn { transition: all 0.2s !important; }
    .chip-btn:hover { border-color: #111 !important; color: #111 !important; background: rgba(0,0,0,0.04) !important; }
    .btn-primary { transition: all 0.2s !important; }
    .btn-primary:hover { opacity: 0.85; transform: translateY(-1px); box-shadow: 0 8px 30px rgba(0,0,0,0.15) !important; }
    .btn-secondary { transition: all 0.2s !important; }
    .btn-secondary:hover { border-color: #111 !important; background: #f8f8f8 !important; color: #111 !important; text-decoration: none; }
  `}</style>
);

// ── NAVBAR ──────────────────────────────────────────────────────────
function Navbar({ onSignIn, onSignUp, isLoggedIn, onLogout, searchQuery, setSearchQuery, onBrowseClick }) {
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 500,
      height: 64, display: "flex", alignItems: "center",
      padding: "0 32px", gap: 24,
      background: "rgba(255,255,255,0.9)",
      backdropFilter: "blur(24px) saturate(1.2)",
      borderBottom: "1px solid #eaeaea",
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, cursor: "pointer" }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <Logo size={30} invert={true} />
        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, letterSpacing: 4, color: "#111", textTransform: "uppercase" }}>
          Phantom<span style={{ color: "#888" }}>Grid</span>
        </span>
      </div>

      {/* Search */}
      <div style={{
        flex: 1, maxWidth: 440,
        display: "flex", alignItems: "center", gap: 10,
        background: "#f4f4f4",
        border: "1px solid #e5e5e5",
        borderRadius: 10, padding: "9px 16px",
        transition: "border-color 0.2s, background 0.2s",
      }}
        onFocus={e => { e.currentTarget.style.borderColor = "#999"; e.currentTarget.style.background = "#fff"; }}
        onBlur={e => { e.currentTarget.style.borderColor = "#e5e5e5"; e.currentTarget.style.background = "#f4f4f4"; }}
      >
        <span style={{ color: "#777" }}><SearchIcon /></span>
        <input
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); if (onBrowseClick) onBrowseClick(); }}
          placeholder="Search cars, brands, models..."
          style={{
            flex: 1, background: "none", border: "none", outline: "none",
            color: "#111", fontFamily: "'Inter', sans-serif",
            fontSize: 13, fontWeight: 500,
          }}
        />
        <span style={{ fontFamily: "'Syne Mono', monospace", fontSize: 10, color: "#888", border: "1px solid #ddd", borderRadius: 4, padding: "2px 7px", background: "#f8f8f8" }}>⌘K</span>
      </div>

      {/* Nav links */}
      <div style={{ display: "flex", gap: 32, alignItems: "center", marginLeft: 8 }}>
        <span className="nav-link" onClick={onBrowseClick} style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: "#555", cursor: "pointer", whiteSpace: "nowrap" }}>Showroom</span>
        {["Brands", "Trending"].map(l => (
          <span key={l} className="nav-link" style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: "#555", cursor: "pointer", whiteSpace: "nowrap" }}>{l}</span>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {/* Auth buttons */}
      {isLoggedIn ? (
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, color: "#fff" }}>P</div>
          <button onClick={onLogout} style={{ padding: "7px 16px", borderRadius: 8, border: "1px solid #e0e0e0", background: "transparent", color: "#555", fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 500, cursor: "pointer", transition: "all 0.2s" }} className="btn-secondary" >Sign Out</button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
          <button onClick={onSignIn} className="btn-secondary" style={{ padding: "8px 20px", borderRadius: 8, border: "1px solid #ddd", background: "transparent", color: "#333", fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>Log In</button>
          <button onClick={onSignUp} className="btn-primary" style={{ padding: "8px 20px", borderRadius: 8, border: "border-box", background: "#111", color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer", boxShadow: "0 0 16px rgba(0,0,0,0.15)" }}>Join Now</button>
        </div>
      )}
    </nav>
  );
}

// ── HERO SECTION ────────────────────────────────────────────────────
function Hero({ onSignUp, onBrowseClick }) {
  return (
    <section style={{
      minHeight: "85vh", paddingTop: 64,
      display: "grid", gridTemplateColumns: "1fr 1fr",
      position: "relative", overflow: "hidden",
      background: "#fff", borderBottom: "1px solid #eaeaea",
    }}>
      {/* Grid bg light */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0,
        backgroundImage: "linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        maskImage: "radial-gradient(ellipse at 80% 50%, black 20%, transparent 70%)",
        WebkitMaskImage: "radial-gradient(ellipse at 80% 50%, black 20%, transparent 70%)"
      }} />

      {/* LEFT — text */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "80px 48px 80px 80px", position: "relative", zIndex: 1 }}>
        <h1 className="fade-up-1" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: "clamp(48px,5.5vw,84px)", lineHeight: 1.05, letterSpacing: -2, marginBottom: 24, color: "#111" }}>
          The best 3D<br /> car viewer <br /> <span style={{ color: "#666" }}>on the web</span>
        </h1>

        <p className="fade-up-2" style={{ fontFamily: "'Inter', sans-serif", fontSize: 18, lineHeight: 1.6, color: "#555", fontWeight: 400, maxWidth: 480, marginBottom: 44 }}>
          Discover the world’s most immersive automotive showcase. Search any car, rotate it freely, and inspect every detail in absolute 3D.
        </p>

        <div className="fade-up-3" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 56 }}>
          <button onClick={onBrowseClick} className="btn-primary" style={{ padding: "16px 36px", borderRadius: 8, border: "none", background: "#111", color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 600, cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,0.15)" }}>
            Explore Cars
          </button>
          <button onClick={onSignUp} className="btn-secondary" style={{ padding: "16px 36px", borderRadius: 8, border: "1px solid #ccc", background: "transparent", color: "#333", fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
            Join the Community
          </button>
        </div>

        {/* Stats */}
        <div className="fade-up-4" style={{ display: "flex", gap: 40, borderTop: "1px solid #eee", paddingTop: 32, width: "100%", maxWidth: 500 }}>
          {[["500+", "3D Models"], ["360°", "Interactive Rotation"], ["4K", "Stunning Quality"]].map(([n, l]) => (
            <div key={l}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 22, color: "#111" }}>
                {n}
              </div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: "#777", letterSpacing: 1, textTransform: "uppercase", marginTop: 6, fontWeight: 500 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — 3D Floating Viewer */}
      <div className="fade-up-5" style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* We use transparent=1 so the background matches the page */}
        <SketchfabViewer uid={HERO_CAR.sketchfabId} style={{ width: "120%", height: "120%", maxWidth: "1200px", zIndex: 2, transform: "scale(1.1)" }} interactive={true} transparent={1} />
        
        {/* Subtle overlay badges */}
        <div style={{ position: "absolute", bottom: 40, right: 40, zIndex: 10, background: "rgba(255,255,255,0.9)", backdropFilter: "blur(12px)", border: "1px solid #ddd", borderRadius: 24, padding: "8px 16px", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 10px 30px rgba(0,0,0,0.08)", pointerEvents: "none" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#111", animation: "pulse 2s ease-in-out infinite" }} />
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, color: "#111", letterSpacing: 0.5 }}>INTERACTIVE 3D</span>
        </div>
        <div style={{ position: "absolute", bottom: 40, left: "-40px", zIndex: 10, pointerEvents: "none" }}>
            <div style={{ fontFamily: "'Syne Mono', monospace", fontSize: 12, letterSpacing: 3, color: "#888", marginBottom: 4, textTransform: "uppercase" }}>FEATURED</div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 24, color: "#111", letterSpacing: -0.5 }}>{HERO_CAR.brand} {HERO_CAR.name}</div>
        </div>
      </div>
    </section>
  );
}

// ── MARQUEE ──────────────────────────────────────────────────────────
function Marquee() {
  const brands = ["Ferrari", "Lamborghini", "Bugatti", "Porsche", "McLaren", "BMW", "Audi", "Mercedes-AMG", "Tesla", "Ford", "Corvette", "Rolls-Royce", "Bentley", "Pagani", "Koenigsegg", "Rimac"];
  const doubled = [...brands, ...brands];
  return (
    <div style={{ borderBottom: "1px solid #eaeaea", padding: "24px 0", overflow: "hidden", background: "#fff" }}>
      <div style={{ display: "flex", gap: 64, width: "max-content", animation: "marquee 40s linear infinite" }}>
        {doubled.map((b, i) => (
          <span key={i} style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "#ccc", whiteSpace: "nowrap" }}>
            <span style={{ width: 4, height: 4, borderRadius: "50%", background: "#e0e0e0", flexShrink: 0 }} />{b}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── FEATURES SECTION ─────────────────────────────────────────────────
function FeaturesSection() {
  const features = [
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>
        </svg>
      ),
      title: "Full 360° Rotation",
      desc: "Drag, spin and tilt every model in real time. Explore cars from any angle — top, bottom, inside and out.",
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
      ),
      title: "Search Any Car",
      desc: "Type any brand, model or year. Our live search pulls from 500+ 3D automotive models instantly.",
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
        </svg>
      ),
      title: "4K Model Quality",
      desc: "Every model is rendered in stunning 4K detail — from brake calipers to interior stitching, nothing is missed.",
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
        </svg>
      ),
      title: "Performance Specs",
      desc: "Each car comes with real performance data — engine, horsepower, 0–100 times and top speed.",
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      ),
      title: "Curated Collection",
      desc: "Every model is hand-picked and verified — only the finest supercars, hypercars and classics make the cut.",
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </svg>
      ),
      title: "Share & Embed",
      desc: "Share any car model with a link or embed it directly on any website — fully interactive, zero setup.",
    },
  ];

  return (
    <section style={{ padding: "100px 48px", background: "#fff", borderBottom: "1px solid #eaeaea" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 72 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 20, background: "#f4f4f4", border: "1px solid #e5e5e5", borderRadius: 20, padding: "6px 16px" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#111" }} />
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#555" }}>Why PhantomGrid</span>
          </div>
          <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: "clamp(30px,4vw,52px)", letterSpacing: -1.5, color: "#111", lineHeight: 1.1, marginBottom: 18 }}>
            Everything you need.<br /><span style={{ color: "#999" }}>Nothing you don't.</span>
          </h2>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 17, color: "#666", maxWidth: 520, margin: "0 auto", lineHeight: 1.7 }}>
            The most complete 3D automotive showcase platform — built for enthusiasts who demand the real thing.
          </p>
        </div>

        {/* Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1, background: "#eaeaea", border: "1px solid #eaeaea", borderRadius: 16, overflow: "hidden" }}>
          {features.map((f, i) => (
            <div key={i} style={{ background: "#fff", padding: "40px 36px", transition: "background 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.background = "#fafafa"}
              onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "#f4f4f4", border: "1px solid #e5e5e5", display: "flex", alignItems: "center", justifyContent: "center", color: "#111", marginBottom: 20 }}>
                {f.icon}
              </div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 17, color: "#111", marginBottom: 10 }}>{f.title}</div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "#666", lineHeight: 1.7 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── HOW IT WORKS ──────────────────────────────────────────────────────
function HowItWorks({ onSignUp }) {
  const steps = [
    { num: "01", title: "Search any car", desc: "Type a brand, model or category in the search bar. We'll instantly surface the best 3D models from our library.", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> },
    { num: "02", title: "Interact in 3D", desc: "Click, drag and rotate the model in any direction. Zoom in to inspect every panel gap, every rim spoke, every detail.", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/></svg> },
    { num: "03", title: "Explore specs", desc: "Read real performance data alongside each model — engine type, horsepower, 0–100 sprint and top speed.", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg> },
  ];

  return (
    <section style={{ padding: "100px 48px", background: "#fafafa", borderBottom: "1px solid #eaeaea" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
          {/* Left text */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 20, background: "#fff", border: "1px solid #eaeaea", borderRadius: 20, padding: "6px 16px" }}>
              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#555" }}>How It Works</span>
            </div>
            <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: "clamp(28px,3.5vw,46px)", letterSpacing: -1.5, color: "#111", lineHeight: 1.1, marginBottom: 20 }}>
              Three steps.<br /><span style={{ color: "#999" }}>Infinite detail.</span>
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, color: "#666", lineHeight: 1.7, marginBottom: 40, maxWidth: 400 }}>
              PhantomGrid is built for people who take cars seriously. No gimmicks — just the most immersive 3D experience on the web.
            </p>
            <button onClick={onSignUp} style={{ padding: "14px 32px", borderRadius: 8, border: "none", background: "#111", color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
              Start for Free →
            </button>
          </div>

          {/* Right steps */}
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {steps.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 24, padding: "28px 0", borderBottom: i < steps.length - 1 ? "1px solid #eaeaea" : "none", alignItems: "flex-start" }}>
                <div style={{ fontFamily: "'Syne Mono', monospace", fontSize: 12, fontWeight: 700, color: "#bbb", letterSpacing: 2, flexShrink: 0, marginTop: 4, width: 28 }}>{s.num}</div>
                <div style={{ width: 40, height: 40, borderRadius: 10, border: "1px solid #e5e5e5", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: "#333", flexShrink: 0 }}>{s.icon}</div>
                <div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 16, color: "#111", marginBottom: 6 }}>{s.title}</div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "#666", lineHeight: 1.7 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── FEATURED CAR SPOTLIGHT ────────────────────────────────────────────
function FeaturedSpotlight({ onSignUp }) {
  const car = CARS[2]; // Bugatti Chiron
  return (
    <section style={{ padding: "100px 48px", background: "#fff", borderBottom: "1px solid #eaeaea" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 72, alignItems: "center" }}>
          {/* 3D Viewer */}
          <div style={{ height: 460, borderRadius: 16, overflow: "hidden", border: "1px solid #eaeaea", background: "#f8f8f8", boxShadow: "0 20px 60px rgba(0,0,0,0.06)", position: "relative" }}>
            <SketchfabViewer uid={car.sketchfabId} style={{ width: "100%", height: "100%" }} interactive={true} transparent={1} />
            <div style={{ position: "absolute", top: 16, left: 16, background: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)", border: "1px solid #eaeaea", borderRadius: 20, padding: "5px 14px", fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 1, color: "#333", pointerEvents: "none" }}>
              ★ EDITOR'S PICK
            </div>
          </div>

          {/* Content */}
          <div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 2, color: "#888", textTransform: "uppercase", marginBottom: 12 }}>{car.brand} · {car.category}</div>
            <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: "clamp(28px,3.5vw,48px)", letterSpacing: -1.5, color: "#111", lineHeight: 1.05, marginBottom: 16 }}>
              {car.name}
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, color: "#555", lineHeight: 1.8, marginBottom: 36, fontWeight: 400 }}>
              {car.desc}
            </p>

            {/* Specs grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 36 }}>
              {Object.entries(car.specs).map(([k, v]) => (
                <div key={k} style={{ padding: "16px", border: "1px solid #eaeaea", borderRadius: 10, background: "#fafafa" }}>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#999", marginBottom: 6 }}>{k}</div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 18, color: "#111" }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={onSignUp} style={{ flex: 1, padding: "14px", borderRadius: 8, border: "none", background: "#111", color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
                View Full Model →
              </button>
              <button style={{ padding: "14px 20px", borderRadius: 8, border: "1px solid #ddd", background: "transparent", color: "#333", fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                ♡ Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── BRANDS STRIP ─────────────────────────────────────────────────────
function BrandsStrip() {
  const brands = [
    { name: "Ferrari", count: "12 models" },
    { name: "Lamborghini", count: "9 models" },
    { name: "Bugatti", count: "6 models" },
    { name: "Porsche", count: "18 models" },
    { name: "McLaren", count: "11 models" },
    { name: "BMW M", count: "14 models" },
    { name: "Mercedes AMG", count: "10 models" },
    { name: "Audi Sport", count: "8 models" },
  ];
  return (
    <section style={{ padding: "80px 48px", background: "#fafafa", borderBottom: "1px solid #eaeaea" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
          <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 28, letterSpacing: -1, color: "#111" }}>Top Brands</h2>
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "#888", fontWeight: 500 }}>60+ brands available</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {brands.map((b, i) => (
            <div key={i} style={{ padding: "20px 24px", border: "1px solid #eaeaea", borderRadius: 12, background: "#fff", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "space-between" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#111"; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.06)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#eaeaea"; e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
              <div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 15, color: "#111", marginBottom: 4 }}>{b.name}</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#999", fontWeight: 500 }}>{b.count}</div>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── CTA BANNER ────────────────────────────────────────────────────────
function CTABanner({ onSignUp }) {
  return (
    <section style={{ padding: "100px 48px", background: "#111", position: "relative", overflow: "hidden" }}>
      {/* subtle grid */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "60px 60px", pointerEvents: "none" }} />
      <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
        <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: "clamp(28px,4vw,52px)", color: "#fff", letterSpacing: -1.5, lineHeight: 1.1, marginBottom: 20 }}>
          Ready to explore the world's finest cars?
        </h2>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 17, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, marginBottom: 40, fontWeight: 400 }}>
          Join thousands of car enthusiasts on PhantomGrid. Free forever — no credit card required.
        </p>
        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={onSignUp} style={{ padding: "16px 36px", borderRadius: 8, border: "none", background: "#fff", color: "#111", fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 30px rgba(255,255,255,0.1)" }}>
            Create Free Account
          </button>
          <button style={{ padding: "16px 36px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(255,255,255,0.6)", fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
            Browse Models
          </button>
        </div>
        <div style={{ marginTop: 24, fontFamily: "'Inter', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)" }}>
          500+ cars · 60+ brands · Full 3D interaction
        </div>
      </div>
    </section>
  );
}

// ── CAR CARD ─────────────────────────────────────────────────────────
function CarCard({ car, onClick, locked }) {
  const [liked, setLiked] = useState(false);
  return (
    <div
      className="card-hover"
      onClick={() => locked ? null : onClick(car)}
      style={{
        background: "#fff", borderRadius: 12,
        border: "1px solid #ebebeb",
        overflow: "hidden", cursor: locked ? "default" : "pointer",
        position: "relative",
        boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
        filter: locked ? "blur(2px) grayscale(0.8)" : "none",
        pointerEvents: locked ? "none" : "auto",
      }}
    >
      {/* Viewer thumbnail */}
      <div style={{ position: "relative", height: 220, background: "#f8f8f8", overflow: "hidden", borderBottom: "1px solid #f0f0f0" }}>
        {/* Use transparent=1 for the card embeds too so they match the light bg nicely */}
        <SketchfabViewer uid={car.sketchfabId} style={{ width: "100%", height: "100%", pointerEvents: "none" }} interactive={false} transparent={1} />
        
        <div className="card-overlay" style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.03)", opacity: 0, transition: "opacity 0.2s", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 50, height: 50, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "1px solid #ddd", boxShadow: "0 8px 24px rgba(0,0,0,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#111" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 2 }}><path d="M5 3l14 9-14 9V3z" /></svg>
          </div>
        </div>
        {/* Category badge */}
        <div style={{ position: "absolute", top: 12, left: 12, background: "rgba(255,255,255,0.9)", backdropFilter: "blur(4px)", border: "1px solid #eaeaea", borderRadius: 4, padding: "4px 8px", fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: 1, color: "#555" }}>
          {car.category.toUpperCase()}
        </div>
      </div>

      {/* Card body */}
      <div style={{ padding: "20px" }}>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: 1.5, color: "#888", marginBottom: 6, textTransform: "uppercase" }}>{car.brand}</div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 18, color: "#111", marginBottom: 16, lineHeight: 1.2 }}>{car.name}</div>

        {/* Mini specs */}
        <div style={{ display: "flex", gap: 20, marginBottom: 18 }}>
          {Object.entries(car.specs).slice(0, 2).map(([k, v]) => (
            <div key={k}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 14, color: "#333" }}>{v}</div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: "#999", fontWeight: 500, marginTop: 2 }}>{k}</div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 16, borderTop: "1px solid #f0f0f0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
             <button
              onClick={e => { e.stopPropagation(); setLiked(l => !l); }}
              style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: liked ? "#ff3366" : "#777", background: "none", border: "none", cursor: "pointer", fontFamily: "'Inter', sans-serif", padding: 0 }}
            >
              <HeartIcon filled={liked} />{car.likes}
            </button>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "#777", fontFamily: "'Inter', sans-serif" }}>
              <EyeIcon />{car.views}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
             <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#dfdfdf", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: "bold", color: "#fff" }}>{car.author[0].toUpperCase()}</div>
             <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 500, color: "#666" }}>{car.author}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── LOGIN WALL ───────────────────────────────────────────────────────
function LoginWall({ onSignUp }) {
  return (
    <div style={{ position: "relative", marginTop: -60, zIndex: 10, paddingBottom: 60 }}>
      <div style={{ height: 160, background: "linear-gradient(to bottom, transparent, #fafafa)", marginBottom: -2 }} />
      <div style={{ background: "#fafafa", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: "#fff", border: "1px solid #eaeaea", display: "flex", alignItems: "center", justifyContent: "center", color: "#111", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          <LockIcon />
        </div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 26, color: "#111", textAlign: "center" }}>
          Join to explore all models
        </div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, color: "#666", textAlign: "center", maxWidth: 440, lineHeight: 1.6, fontWeight: 400 }}>
          Create a free account to unlock all 500+ premium 3D cars, full rotation controls, and detailed performance specs.
        </div>
        <button onClick={onSignUp} className="btn-primary" style={{ marginTop: 16, padding: "14px 36px", borderRadius: 8, border: "none", background: "#111", color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 600, cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,0.15)" }}>
          Sign Up for Free
        </button>
      </div>
    </div>
  );
}

// ── AUTH MODAL ────────────────────────────────────────────────────────
function AuthModal({ mode, onClose, onSuccess, switchMode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!email || !password) { setError("Please fill all fields."); return; }
    if (mode === "signup" && !name) { setError("Please enter your name."); return; }
    onSuccess({ name: name || email.split("@")[0], email });
  };

  const inputStyle = {
    width: "100%", padding: "14px 16px", borderRadius: 8,
    border: "1px solid #ccc", background: "#fff",
    color: "#111", fontFamily: "'Inter', sans-serif", fontSize: 14,
    outline: "none", transition: "border-color 0.2s, box-shadow 0.2s",
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.85)", backdropFilter: "blur(12px)", animation: "fadeIn 0.2s ease" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ width: "100%", maxWidth: 420, background: "#fff", border: "1px solid #eaeaea", borderRadius: 16, padding: 48, position: "relative", animation: "fadeUp 0.3s ease", boxShadow: "0 20px 60px rgba(0,0,0,0.1)" }}>

        <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, width: 34, height: 34, borderRadius: 8, border: "none", background: "#f4f4f4", color: "#555", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }} className="btn-secondary">
          <CloseIcon />
        </button>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32, justifyContent: "center" }}>
          <Logo size={32} invert={true} />
        </div>

        <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 26, color: "#111", marginBottom: 8, textAlign: "center", letterSpacing: -0.5 }}>
          {mode === "signin" ? "Welcome back." : "Create your account."}
        </h2>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "#666", marginBottom: 32, fontWeight: 400, textAlign: "center" }}>
          {mode === "signin" ? "Log in to access your 3D models." : "Join the largest 3D car showcase platform."}
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {mode === "signup" && (
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" style={inputStyle}
              onFocus={e => { e.target.style.borderColor = "#111"; e.target.style.boxShadow = "0 0 0 4px rgba(0,0,0,0.05)"; }}
              onBlur={e => { e.target.style.borderColor = "#ccc"; e.target.style.boxShadow = "none"; }} />
          )}
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" type="email" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "#111"; e.target.style.boxShadow = "0 0 0 4px rgba(0,0,0,0.05)"; }}
            onBlur={e => { e.target.style.borderColor = "#ccc"; e.target.style.boxShadow = "none"; }} />
          <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "#111"; e.target.style.boxShadow = "0 0 0 4px rgba(0,0,0,0.05)"; }}
            onBlur={e => { e.target.style.borderColor = "#ccc"; e.target.style.boxShadow = "none"; }} />

          {error && <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#d32f2f", padding: "12px", background: "#ffebee", border: "1px solid #ffcdd2", borderRadius: 8, fontWeight: 500 }}>{error}</div>}

          <button onClick={handleSubmit} className="btn-primary" style={{ padding: "16px", borderRadius: 8, border: "none", background: "#111", color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 600, cursor: "pointer", marginTop: 8, boxShadow: "0 8px 20px rgba(0,0,0,0.15)" }}>
            {mode === "signin" ? "Log In" : "Sign Up"}
          </button>
        </div>

        <div style={{ marginTop: 32, textAlign: "center", fontFamily: "'Inter', sans-serif", fontSize: 14, color: "#666" }}>
          {mode === "signin" ? "New to PhantomGrid? " : "Already have an account? "}
          <span onClick={switchMode} style={{ color: "#111", cursor: "pointer", fontWeight: 700, textDecoration: "underline" }}>
            {mode === "signin" ? "Sign Up" : "Log In"}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── CAR MODAL (full viewer) ──────────────────────────────────────────
function CarModal({ car, onClose }) {
  if (!car) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 900, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 32, animation: "fadeIn 0.2s ease" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ width: "100%", maxWidth: 1200, maxHeight: "90vh", background: "#fff", borderRadius: 16, overflow: "hidden", display: "grid", gridTemplateColumns: "1fr 380px", animation: "fadeUp 0.3s ease", boxShadow: "0 24px 80px rgba(0,0,0,0.3)" }}>

        {/* 3D Viewer Area */}
        <div style={{ height: "calc(90vh - 60px)", minHeight: 600, background: "#fafafa", position: "relative", borderRight: "1px solid #eaeaea" }}>
          <SketchfabViewer uid={car.sketchfabId} style={{ width: "100%", height: "100%" }} interactive={true} />
          
          <div style={{ position: "absolute", top: 24, left: 24, display: "flex", gap: 8 }}>
            <button className="btn-secondary" style={{ padding: "8px 16px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", color: "#333", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              Share
            </button>
            <button className="btn-secondary" style={{ padding: "8px 16px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", color: "#333", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              Embed
            </button>
          </div>

          <div style={{ position: "absolute", bottom: 24, left: 24, display: "flex", alignItems: "center", gap: 8, color: "#111", background: "rgba(255,255,255,0.9)", padding: "10px 16px", borderRadius: 8, border: "1px solid #ddd", fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 500, boxShadow: "0 4px 12px rgba(0,0,0,0.05)", pointerEvents: "none" }}>
            <RotateIcon /> Left Click to Rotate · Scroll to Zoom
          </div>
        </div>

        {/* Details Panel */}
        <div style={{ padding: 32, overflowY: "auto", display: "flex", flexDirection: "column", background: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
             <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: 8, border: "none", background: "#f0f0f0", color: "#555", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }} className="btn-secondary">
              <CloseIcon />
            </button>
          </div>

          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#888", marginBottom: 8, textTransform: "uppercase" }}>{car.brand} · {car.category}</div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 32, color: "#111", lineHeight: 1.1, marginBottom: 16, letterSpacing: -0.5 }}>{car.name}</div>
          
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32, paddingBottom: 24, borderBottom: "1px solid #eaeaea" }}>
             <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: "bold", color: "#fff" }}>{car.author[0].toUpperCase()}</div>
             <div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, color: "#111" }}>{car.author}</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#777" }}>Pro Creator</div>
             </div>
             <button style={{ marginLeft: "auto", padding: "6px 14px", borderRadius: 6, border: "none", background: "#111", color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, cursor: "pointer" }} className="btn-primary">
               Follow
             </button>
          </div>

          {/* Specs */}
          <h3 style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 700, color: "#111", marginBottom: 16 }}>Performance Specs</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 32 }}>
            {Object.entries(car.specs).map(([k, v]) => (
              <div key={k} style={{ padding: "14px 16px", border: "1px solid #eaeaea", borderRadius: 8, background: "#fafafa" }}>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#777", marginBottom: 6 }}>{k}</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 16, color: "#111" }}>{v}</div>
              </div>
            ))}
          </div>

          <h3 style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 700, color: "#111", marginBottom: 12 }}>About this model</h3>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, lineHeight: 1.7, color: "#555", fontWeight: 400, marginBottom: 32, flex: 1 }}>{car.desc}</p>

          {/* Engagement */}
          <div style={{ display: "flex", gap: 12, marginBottom: 24, fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 600, color: "#333" }}>
            <button className="btn-secondary" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px", borderRadius: 8, border: "1px solid #eaeaea", background: "#fff", cursor: "pointer" }}>
              <EyeIcon />{car.views}
            </button>
            <button className="btn-secondary" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px", borderRadius: 8, border: "1px solid #eaeaea", background: "#fff", cursor: "pointer", color: "#ff3366" }}>
              <HeartIcon filled={true} />{car.likes}
            </button>
          </div>

          <button onClick={() => window.open(`https://sketchfab.com/3d-models/${car.sketchfabId}`, '_blank')} className="btn-primary" style={{ padding: "16px", borderRadius: 8, border: "none", background: "#111", color: "#fff", fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 600, cursor: "pointer", width: "100%", boxShadow: "0 8px 24px rgba(0,0,0,0.15)" }}>
            View on Sketchfab ↗
          </button>
        </div>
      </div>
    </div>
  );
}

// ── SHOWROOM SECTION ─────────────────────────────────────────────────
const Showroom = forwardRef(({ searchQuery, isLoggedIn, onSignUp }, ref) => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedCar, setSelectedCar] = useState(null);
  const [fetchedModels, setFetchedModels] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Live Sketchfab Search API
  useEffect(() => {
    if (!searchQuery) {
      setFetchedModels([]);
      return;
    }
    const delay = setTimeout(() => {
      setIsSearching(true);
      fetch(`https://api.sketchfab.com/v3/search?type=models&q=${encodeURIComponent(searchQuery + " car")}`, {
        headers: { "Authorization": `Token ${SF_API_KEY}` }
      })
      .then(r => r.json())
      .then(data => {
        if (data.results) {
          const formatted = data.results.map(item => ({
            id: item.uid,
            brand: "Sketchfab",
            name: item.name.substring(0, 40),
            category: "Search Result",
            views: (item.viewCount || 0).toLocaleString(),
            likes: (item.likeCount || 0).toLocaleString(),
            author: item.user?.username || "creator",
            sketchfabId: item.uid,
            specs: { Polygons: (item.faceCount || 0).toLocaleString(), "Year": new Date(item.publishedAt).getFullYear() },
            desc: item.description?.substring(0, 200) || "3D model found via Sketchfab Search."
          }));
          setFetchedModels(formatted.slice(0, 12));
        }
        setIsSearching(false);
      })
      .catch(err => {
        console.error("Search API Error", err);
        setIsSearching(false);
      });
    }, 700); // Debounce search
    return () => clearTimeout(delay);
  }, [searchQuery]);

  // Merge static fallback cars with fetched cars based on search
  const baseCars = searchQuery ? fetchedModels : CARS;

  const filtered = baseCars.filter(c => {
    if (searchQuery) return true; // Already filtered by Sketchfab API
    const matchCat = activeCategory === "All" || c.category === activeCategory;
    return matchCat;
  });

  const visibleCount = isLoggedIn ? filtered.length : 6;
  const visibleCars = filtered.slice(0, visibleCount);
  const lockedCars = isLoggedIn ? [] : filtered.slice(6, 9);

  return (
    <section ref={ref} style={{ padding: "80px 48px", maxWidth: 1400, margin: "0 auto", background: "#fafafa" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: "clamp(32px,4vw,48px)", letterSpacing: -1, color: "#111", marginBottom: 8 }}>
            Discover 3D Models
          </h2>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, color: "#666" }}>
            Explore our curated gallery of high-fidelity automotive models.
          </p>
        </div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, color: "#888", display: "flex", alignItems: "center", gap: 10 }}>
          {isSearching && <span style={{ width: 12, height: 12, border: "2px solid #ccc", borderTopColor: "#111", borderRadius: "50%", animation: "spin 1s linear infinite" }} />}
          Showing {filtered.length} models
        </div>
      </div>

      {/* Category filters */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 48 }}>
        {CATEGORIES.map(cat => (
          <button key={cat} className="chip-btn" onClick={() => setActiveCategory(cat)} style={{
            padding: "10px 24px", borderRadius: 30,
            border: `1px solid ${activeCategory === cat ? "#111" : "#e0e0e0"}`,
            background: activeCategory === cat ? "#111" : "#fff",
            color: activeCategory === cat ? "#fff" : "#555",
            fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, cursor: "pointer",
            boxShadow: activeCategory === cat ? "0 4px 12px rgba(0,0,0,0.1)" : "none",
          }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 24 }}>
        {visibleCars.map(car => (
          <CarCard key={car.id} car={car} onClick={setSelectedCar} locked={false} />
        ))}
        {lockedCars.map(car => (
          <CarCard key={car.id + "-locked"} car={car} onClick={() => { }} locked={true} />
        ))}
      </div>

      {/* Login wall */}
      {!isLoggedIn && filtered.length > 6 && (
        <LoginWall onSignUp={onSignUp} />
      )}

      {/* Car modal */}
      {selectedCar && <CarModal car={selectedCar} onClose={() => setSelectedCar(null)} />}
    </section>
  );
});

// ── FOOTER ────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ borderTop: "1px solid #eaeaea", padding: "80px 48px 40px", background: "#fff" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48, marginBottom: 56 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <Logo size={28} invert={true} />
              <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: 4, color: "#111", textTransform: "uppercase" }}>
                Phantom<span style={{ color: "#888" }}>Grid</span>
              </span>
            </div>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, lineHeight: 1.8, color: "#666", maxWidth: 320, fontWeight: 400 }}>
              The leading platform to publish, share, and discover interactive 3D automotive content on the web.
            </p>
          </div>
          {[
            ["Explore", ["All Models", "Supercars", "Electric Vehicles", "Collections"]],
            ["For Creators", ["Sell Models", "Store", "Developer API", "Documentation"]],
            ["Company", ["About Us", "Careers", "Press", "Contact"]],
          ].map(([title, links]) => (
            <div key={title}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 14, color: "#111", marginBottom: 20 }}>{title}</div>
              {links.map(l => (
                <div key={l} className="nav-link" style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "#666", marginBottom: 12, cursor: "pointer" }}>{l}</div>
              ))}
            </div>
          ))}
        </div>
        
        <div style={{ height: 1, background: "#eaeaea", width: "100%", marginBottom: 32 }} />
        
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#888", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", gap: 24 }}>
             <span>© 2025 PhantomGrid, Inc.</span>
             <span className="nav-link" style={{ cursor: "pointer" }}>Terms</span>
             <span className="nav-link" style={{ cursor: "pointer" }}>Privacy</span>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            Powered by Sketchfab API
          </span>
        </div>
      </div>
    </footer>
  );
}

// ── APP ────────────────────────────────────────────────────────────────

export default function App() {
  const [authModal, setAuthModal] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const showroomRef = useRef(null);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
    setAuthModal(null);
  };

  const scrollToShowroom = () => {
    if (showroomRef.current) {
      showroomRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      <FontStyle />

      <Navbar
        onSignIn={() => setAuthModal("signin")}
        onSignUp={() => setAuthModal("signup")}
        isLoggedIn={isLoggedIn}
        onLogout={() => { setIsLoggedIn(false); setUser(null); }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onBrowseClick={scrollToShowroom}
      />

      <Hero onSignUp={() => setAuthModal("signup")} onBrowseClick={scrollToShowroom} />
      <Marquee />
      <FeaturesSection />
      <HowItWorks onSignUp={() => setAuthModal("signup")} />
      <FeaturedSpotlight onSignUp={() => setAuthModal("signup")} />
      <BrandsStrip />
      <CTABanner onSignUp={() => setAuthModal("signup")} />
      <Showroom
        ref={showroomRef}
        searchQuery={searchQuery}
        isLoggedIn={isLoggedIn}
        onSignUp={() => setAuthModal("signup")}
      />
      <Footer />

      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => setAuthModal(null)}
          onSuccess={handleAuthSuccess}
          switchMode={() => setAuthModal(authModal === "signin" ? "signup" : "signin")}
        />
      )}
    </div>
  );
}
