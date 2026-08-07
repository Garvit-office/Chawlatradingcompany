"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";

type CropKey = "wheat" | "mustard" | "gram" | "guar";

interface MandiCrop {
  name: string;
  hindiName: string;
  minRate: number;
  maxRate: number;
  change: string;
  trend: "up" | "down" | "stable";
  category: string;
}

const INITIAL_MANDI_RATES: Record<CropKey, MandiCrop> = {
  wheat: { name: "Wheat", hindiName: "गेहूँ", minRate: 2380, maxRate: 2450, change: "+₹30", trend: "up", category: "Food Grain" },
  mustard: { name: "Mustard", hindiName: "सरसों", minRate: 5500, maxRate: 5720, change: "+₹80", trend: "up", category: "Oilseed" },
  gram: { name: "Gram (Chana)", hindiName: "चना", minRate: 6050, maxRate: 6180, change: "-₹20", trend: "down", category: "Pulse" },
  guar: { name: "Guar", hindiName: "ग्वार", minRate: 5300, maxRate: 5400, change: "₹0", trend: "stable", category: "Commercial Crop" },
};

// Seed & Fertilizer benchmarks per Bigha
const CROP_CALC_DATA: Record<CropKey, { seedPerBighaKg: number; dAPPerBigha: number; ureaPerBigha: number; yieldPerBigha: number }> = {
  wheat: { seedPerBighaKg: 30, dAPPerBigha: 12.5, ureaPerBigha: 25, yieldPerBigha: 12 },
  mustard: { seedPerBighaKg: 0.8, dAPPerBigha: 8, ureaPerBigha: 15, yieldPerBigha: 6 },
  gram: { seedPerBighaKg: 12, dAPPerBigha: 10, ureaPerBigha: 5, yieldPerBigha: 5 },
  guar: { seedPerBighaKg: 1, dAPPerBigha: 6, ureaPerBigha: 4, yieldPerBigha: 4 },
};

interface Product {
  id: string;
  title: string;
  category: "seeds" | "pesticides" | "fertilizers";
  season: "Rabi" | "Kharif" | "All Seasons";
  description: string;
  badge: string;
  icon: string;
}

const PRODUCTS: Product[] = [
  {
    id: "p1",
    title: "Pioneer 45S47 Hybrid Mustard Seed",
    category: "seeds",
    season: "Rabi",
    description: "High oil-content hybrid mustard seed with bold grains, excellent branching, and frost resistance.",
    badge: "Bestseller Mustard",
    icon: "🟡",
  },
  {
    id: "p2",
    title: "Advanta 414 & 427 Mustard Seeds",
    category: "seeds",
    season: "Rabi",
    description: "Premium Advanta seeds known for high pod density, strong disease tolerance, and top yield per Bigha.",
    badge: "High Yield",
    icon: "🌾",
  },
  {
    id: "p3",
    title: "Shreeram & Rashi Hybrid Seeds",
    category: "seeds",
    season: "Rabi",
    description: "Certified Wheat, Chana & Mustard seeds from Shreeram and Rashi with high germination rate.",
    badge: "Certified Seed",
    icon: "🌱",
  },
  {
    id: "p4",
    title: "Tata Agriculture & Pioneer Hybrid Range",
    category: "seeds",
    season: "All Seasons",
    description: "100% genuine seed varieties from Tata and Pioneer engineered for max drought & pest resistance.",
    badge: "100% Original",
    icon: "🛡️",
  },
  {
    id: "p5",
    title: "IFFCO / KRIBHCO DAP & NPK Fertilizer",
    category: "fertilizers",
    season: "All Seasons",
    description: "Essential root-growth fertilizers (DAP 18:46:0 and NPK balanced mixtures) for maximum plant vigor.",
    badge: "Essential Input",
    icon: "🧪",
  },
  {
    id: "p6",
    title: "Urea, MOP & Single Super Phosphate (SSP)",
    category: "fertilizers",
    season: "All Seasons",
    description: "High-grade Neem-coated Urea, Muriate of Potash (MOP), and SSP for healthy tillering & soil sulfur levels.",
    badge: "Soil Doctor",
    icon: "⚡",
  },
];

export default function ChawlaTradingWebsite() {
  const [mandiRates, setMandiRates] = useState<Record<CropKey, MandiCrop>>(INITIAL_MANDI_RATES);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  // Admin Modal States
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [adminKey, setAdminKey] = useState<string>("");
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [editRates, setEditRates] = useState<Record<CropKey, MandiCrop>>(INITIAL_MANDI_RATES);

  // Calculator States
  const [bighas, setBighas] = useState<number>(5);
  const [selectedCrop, setSelectedCrop] = useState<CropKey>("wheat");

  // Filter & UI States
  const [productCategory, setProductCategory] = useState<string>("all");
  const [showAlertModal, setShowAlertModal] = useState<boolean>(false);
  const [whatsappPhone, setWhatsappPhone] = useState<string>("");
  const [alertSubscribed, setAlertSubscribed] = useState<boolean>(false);
  const [inquirySent, setInquirySent] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const savedRates = localStorage.getItem("chawla_mandi_rates");
    const savedTime = localStorage.getItem("chawla_mandi_time");

    if (savedRates) {
      try {
        setMandiRates(JSON.parse(savedRates));
        setEditRates(JSON.parse(savedRates));
      } catch (e) {}
    }

    if (savedTime) {
      setLastUpdated(savedTime);
    } else {
      setLastUpdated(new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }));
    }
  }, []);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminKey === "58b") {
      setIsAdminAuthenticated(true);
    } else {
      alert("Incorrect Access Key! Enter '58b'");
    }
  };

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    const currentTime = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    setMandiRates(editRates);
    setLastUpdated(currentTime);
    localStorage.setItem("chawla_mandi_rates", JSON.stringify(editRates));
    localStorage.setItem("chawla_mandi_time", currentTime);
    setShowAdminModal(false);
    setIsAdminAuthenticated(false);
    setAdminKey("");
  };

  const cropData = mandiRates[selectedCrop];
  const avgRate = Math.round((cropData.minRate + cropData.maxRate) / 2);
  const calcData = CROP_CALC_DATA[selectedCrop];
  
  // Requirement Calculations based on user's exact per-Bigha figures
  const totalSeedReqKg = (bighas * calcData.seedPerBighaKg).toFixed(1);
  const totalDAPReq = (bighas * calcData.dAPPerBigha).toFixed(1);
  const totalUreaReq = (bighas * calcData.ureaPerBigha).toFixed(1);
  const estYieldQuintals = (bighas * calcData.yieldPerBigha).toFixed(1);
  const estGrossIncome = (parseFloat(estYieldQuintals) * avgRate).toLocaleString("en-IN");

  const filteredProducts = PRODUCTS.filter(
    (p) => productCategory === "all" || p.category === productCategory
  );

  const handleAlertSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setAlertSubscribed(true);
    setTimeout(() => {
      setAlertSubscribed(false);
      setShowAlertModal(false);
      setWhatsappPhone("");
    }, 2500);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
    setTimeout(() => setInquirySent(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-slate-800 font-sans antialiased selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Top Notification Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 text-white text-[10px] sm:text-[11px] font-semibold py-2 px-3 text-center tracking-wide flex items-center justify-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
        <span className="truncate">Gajsinghpur Dhan Mandi • Shop 58-B • License & GST Verified</span>
      </div>

      {/* Responsive Navbar */}
      <header className="bg-white/90 backdrop-blur-md border-b border-emerald-900/5 px-3 sm:px-8 py-3 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 relative flex-shrink-0 flex items-center justify-center bg-emerald-50 rounded-xl border border-emerald-200/60 shadow-inner">
              <Image src="/favicon.ico" alt="Chawla Trading Logo" width={24} height={24} className="object-contain" />
            </div>
            <div>
              <h1 className="text-slate-900 font-black text-sm sm:text-lg leading-tight tracking-tight">
                Chawla Trading Company
              </h1>
              <p className="text-emerald-700 text-[9px] sm:text-[11px] font-bold tracking-wide uppercase">
                Grain Merchant & Commission Agent
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#mandi-bhav" className="hover:text-emerald-700 transition">Mandi Bhav</a>
            <a href="#calculator" className="hover:text-emerald-700 transition">Land Calculator</a>
            <a href="#catalog" className="hover:text-emerald-700 transition">Seed Catalog</a>
            <a href="#contact" className="hover:text-emerald-700 transition">Inquiry</a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="tel:+919414506063"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition shadow-md shadow-emerald-600/20 active:scale-95 whitespace-nowrap"
            >
              <span>📞 <span className="hidden sm:inline">+91 </span>94145-06063</span>
            </a>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Slide Drawer Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden pt-3 pb-2 border-t border-slate-100 mt-2 flex flex-col gap-2.5 text-xs font-bold text-slate-700">
            <a href="#mandi-bhav" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-emerald-50 rounded-lg transition">
              📊 Mandi Bhav
            </a>
            <a href="#calculator" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-emerald-50 rounded-lg transition">
              🧮 Land Calculator
            </a>
            <a href="#catalog" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-emerald-50 rounded-lg transition">
              🌾 Seed Catalog
            </a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-emerald-50 rounded-lg transition">
              📩 Trade Inquiry
            </a>
          </nav>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative pt-8 sm:pt-12 pb-10 sm:pb-14 px-4 overflow-hidden bg-gradient-to-b from-white via-emerald-50/30 to-[#F8FAF8]">
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-emerald-100/80 border border-emerald-200 text-emerald-900 text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full mb-4 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Proprietor: Hari Krishan Chawla (Honey)
          </div>

          <h2 className="text-2xl xs:text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.2]">
            Transparent Bidding, Quality Seeds &{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-600 block sm:inline mt-1 sm:mt-0">
              Live Mandi Rates
            </span>
          </h2>

          <p className="text-slate-600 text-xs sm:text-base mt-3 sm:mt-4 max-w-xl mx-auto leading-relaxed">
            Your single destination for accurate crop weighing, fair auction rates, instant cash/NEFT payments, and certified hybrid seed supplies in Gajsinghpur.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-md mx-auto mt-6 sm:mt-8">
            <a
              href="#mandi-bhav"
              className="w-full sm:w-auto flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 px-5 rounded-xl transition text-center shadow-lg shadow-emerald-600/20 active:scale-95"
            >
              📊 Check Today's Mandi Bhav
            </a>
            <a
              href="#calculator"
              className="w-full sm:w-auto flex-1 bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs py-3.5 px-5 rounded-xl transition text-center shadow-sm active:scale-95"
            >
              🧮 Land Input Calculator
            </a>
          </div>
        </div>
      </section>

      {/* --- FEATURE 1: LIVE MANDI BHAV --- */}
      <section id="mandi-bhav" className="py-8 sm:py-12 px-3 sm:px-8 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-3 sm:gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-emerald-700 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider">Live Daily Updates</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-bold">
                Updated: {lastUpdated}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">Gajsinghpur Mandi Rates (मंडी भाव)</h3>
            <p className="text-slate-500 text-xs mt-0.5">Auction ranges for Shop 58-B (in ₹ / Quintal)</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto">
            <button
              onClick={() => setShowAdminModal(true)}
              className="flex-1 sm:flex-none bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-xs px-3 py-2.5 rounded-xl transition cursor-pointer text-center whitespace-nowrap"
            >
              ✏️ Update Rates
            </button>

            <button
              onClick={() => setShowAlertModal(true)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 font-bold text-xs px-3.5 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap"
            >
              <span>💬 Get WhatsApp Alerts</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {(Object.keys(mandiRates) as CropKey[]).map((key) => {
            const item = mandiRates[key];
            return (
              <div
                key={key}
                className="bg-white border border-slate-200/90 p-4 sm:p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-emerald-300 transition flex flex-col justify-between"
              >
                <div className="flex justify-between items-start mb-2 gap-2">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">{item.name}</h4>
                    <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">{item.hindiName}</p>
                  </div>
                  <span className="text-[10px] sm:text-xs bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md font-bold text-slate-600 whitespace-nowrap">
                    {item.category}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="flex items-baseline justify-between gap-1">
                    <div>
                      <span className="text-lg sm:text-xl font-black text-emerald-800">
                        ₹{item.minRate.toLocaleString("en-IN")} - ₹{item.maxRate.toLocaleString("en-IN")}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium block">Range / Qtl</span>
                    </div>
                    <span
                      className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                        item.trend === "up"
                          ? "bg-emerald-100 text-emerald-800"
                          : item.trend === "down"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {item.change}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 p-3 sm:p-3.5 bg-amber-50/80 border border-amber-200/60 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs text-amber-900">
          <div className="flex items-start gap-2">
            <span className="text-base flex-shrink-0">ℹ️</span>
            <p className="leading-snug text-[11px] sm:text-xs">
              <strong>Quality Note:</strong> Actual payout depends on morning auction bidding, grain size, and moisture content at Shop 58-B.
            </p>
          </div>
          <a
            href="https://wa.me/919414506063?text=Hello,%20I%20want%20to%20confirm%20today's%20exact%20mandi%20rate%20for%20my%20crop"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto text-center bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-bold px-3 py-1.5 rounded-xl transition whitespace-nowrap text-[11px]"
          >
            Confirm Rate 💬
          </a>
        </div>
      </section>

      {/* --- FEATURE 2: UPDATED FARMER INPUT & PROFIT CALCULATOR --- */}
      <section id="calculator" className="py-8 sm:py-12 px-3 sm:px-4 bg-white border-y border-slate-200/80">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-6 sm:mb-8">
            <span className="text-amber-700 text-xs font-extrabold uppercase tracking-wider">Smart Farmer Tool</span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">Land Requirement & Yield Estimator</h3>
            <p className="text-slate-500 text-xs mt-1">Calculated per Bigha: Wheat (30kg), Mustard (800g), Gram (12kg), Guar (1kg)</p>
          </div>

          <div className="bg-[#F8FAF8] border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
            {/* Input Controls */}
            <div className="md:col-span-5 space-y-4 sm:space-y-5">
              <div>
                <label className="text-slate-800 font-bold text-xs mb-2 block">1. Select Target Crop (फसल देखें)</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(mandiRates) as CropKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setSelectedCrop(key)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition text-left cursor-pointer ${
                        selectedCrop === key
                          ? "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {mandiRates[key].name} ({mandiRates[key].hindiName})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-slate-800 font-bold text-xs">2. Total Land Size (बीघा में जमीन)</label>
                  <span className="text-emerald-700 font-black text-sm">{bighas} Bigha</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={bighas}
                  onChange={(e) => setBighas(parseInt(e.target.value) || 1)}
                  className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>1 Bigha</span>
                  <span>25 Bigha</span>
                  <span>50 Bigha</span>
                </div>
              </div>
            </div>

            {/* Calculated Output Display */}
            <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-sm space-y-3 sm:space-y-4">
              <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm border-b border-slate-100 pb-2.5 flex justify-between items-center flex-wrap gap-1">
                <span>Calculated Inputs for {bighas} Bigha ({cropData.name})</span>
                <span className="text-emerald-700 text-xs font-bold">@ Avg ₹{avgRate}/Qtl</span>
              </h4>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
                <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50/60 border border-amber-200/60">
                  <span className="text-[9px] sm:text-[10px] font-bold text-amber-800 uppercase block">Seed Req.</span>
                  <span className="text-sm sm:text-base font-black text-slate-900">{totalSeedReqKg} kg</span>
                </div>

                <div className="p-2.5 sm:p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/60">
                  <span className="text-[9px] sm:text-[10px] font-bold text-emerald-800 uppercase block">DAP / NPK / SSP</span>
                  <span className="text-sm sm:text-base font-black text-slate-900">{totalDAPReq} kg</span>
                </div>

                <div className="p-2.5 sm:p-3 rounded-xl bg-teal-50/60 border border-teal-200/60">
                  <span className="text-[9px] sm:text-[10px] font-bold text-teal-800 uppercase block">Urea / MOP Req.</span>
                  <span className="text-sm sm:text-base font-black text-slate-900">{totalUreaReq} kg</span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] sm:text-[11px] text-slate-500 font-semibold block">Est. Expected Yield</span>
                  <span className="text-sm sm:text-base font-extrabold text-slate-900">{estYieldQuintals} Quintals</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] sm:text-[11px] text-slate-500 font-semibold block">Est. Gross Mandi Value</span>
                  <span className="text-base sm:text-lg font-black text-emerald-700">₹{estGrossIncome}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FEATURE 3: SEEDS & FERTILIZERS CATALOG --- */}
      <section id="catalog" className="py-10 sm:py-14 px-3 sm:px-8 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-4">
          <div>
            <span className="text-emerald-700 text-xs font-extrabold uppercase tracking-wider">Quality Inventory</span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">Available Seeds & Fertilizers</h3>
            <p className="text-slate-500 text-xs mt-0.5">Pioneer, Advanta, Shreeram, Rashi, Tata Seeds & Fertilizers (DAP, NPK, MOP, Urea, SSP)</p>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 text-xs font-bold overflow-x-auto max-w-full no-scrollbar">
            <button
              onClick={() => setProductCategory("all")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                productCategory === "all" ? "bg-emerald-700 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setProductCategory("seeds")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                productCategory === "seeds" ? "bg-emerald-700 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Seeds
            </button>
            <button
              onClick={() => setProductCategory("fertilizers")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                productCategory === "fertilizers" ? "bg-emerald-700 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Fertilizers
            </button>
            <button
              onClick={() => setProductCategory("pesticides")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                productCategory === "pesticides" ? "bg-emerald-700 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Crop Medicines
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-slate-200/90 p-4 sm:p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-emerald-300 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-2xl sm:text-3xl">{p.icon}</span>
                  <span className="text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    {p.badge}
                  </span>
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1">{p.title}</h4>
                <p className="text-slate-600 text-xs leading-relaxed mb-4">{p.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500">Season: {p.season}</span>
                <a
                  href={`https://wa.me/919414506063?text=Hello%20Chawla%20Trading%20Company,%20I%20want%20to%20inquire%20about%20${encodeURIComponent(
                    p.title
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs px-3 py-1.5 rounded-lg transition whitespace-nowrap"
                >
                  Inquire Price 💬
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trade Inquiry Form */}
      <section id="contact" className="py-10 sm:py-14 px-3 sm:px-4 max-w-lg mx-auto">
        <div className="bg-white border border-slate-200/90 p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl shadow-emerald-900/5">
          <div className="text-center mb-5 sm:mb-6">
            <span className="text-emerald-700 text-xs font-extrabold uppercase tracking-wider">Quick Connect</span>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">Direct Trade Inquiry</h3>
            <p className="text-slate-500 text-xs mt-1">Leave your details for a callback from Hari Krishan Chawla</p>
          </div>

          <form onSubmit={handleInquirySubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="text-slate-700 font-bold mb-1 block">Your Name / नाम</label>
              <input
                type="text"
                required
                placeholder="Enter full name"
                className="w-full bg-[#F8FAF8] border border-slate-200 rounded-xl p-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition"
              />
            </div>

            <div>
              <label className="text-slate-700 font-bold mb-1 block">Mobile Number / फोन नंबर</label>
              <input
                type="tel"
                required
                placeholder="10-digit phone number"
                className="w-full bg-[#F8FAF8] border border-slate-200 rounded-xl p-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition"
              />
            </div>

            <div>
              <label className="text-slate-700 font-bold mb-1 block">Requirement / पूछताछ</label>
              <textarea
                rows={2}
                placeholder="E.g. Inquire about Pioneer 45S47 Mustard seed or DAP/NPK availability"
                className="w-full bg-[#F8FAF8] border border-slate-200 rounded-xl p-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl transition shadow-md shadow-emerald-600/20 active:scale-95 text-xs cursor-pointer"
            >
              {inquirySent ? "✓ Message Sent!" : "Submit Inquiry"}
            </button>
          </form>
        </div>
      </section>

      {/* --- ADMIN RATE MANAGER MODAL --- */}
      {showAdminModal && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setShowAdminModal(false)}
        >
          <div
            className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-2xl flex flex-col max-w-md w-full my-auto max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">⚙️ Shop 58-B Rate Manager</h3>
              <button
                onClick={() => setShowAdminModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {!isAdminAuthenticated ? (
              <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
                <p className="text-slate-500">Enter Access PIN to edit today's live rates:</p>
                <input
                  type="password"
                  required
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Enter Passkey (Hint: 58b)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-emerald-600"
                />
                <button
                  type="submit"
                  className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl hover:bg-emerald-800 transition cursor-pointer"
                >
                  Authenticate
                </button>
              </form>
            ) : (
              <form onSubmit={handleSaveRates} className="space-y-3.5 text-xs">
                <p className="text-emerald-700 font-bold">Update Min / Max Rates (₹/Quintal):</p>

                {(Object.keys(editRates) as CropKey[]).map((key) => (
                  <div key={key} className="bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-200 space-y-1.5">
                    <span className="font-bold text-slate-800 block">{editRates[key].name} ({editRates[key].hindiName})</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-500 block">Min Rate</label>
                        <input
                          type="number"
                          value={editRates[key].minRate}
                          onChange={(e) =>
                            setEditRates({
                              ...editRates,
                              [key]: { ...editRates[key], minRate: Number(e.target.value) },
                            })
                          }
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 block">Max Rate</label>
                        <input
                          type="number"
                          value={editRates[key].maxRate}
                          onChange={(e) =>
                            setEditRates({
                              ...editRates,
                              [key]: { ...editRates[key], maxRate: Number(e.target.value) },
                            })
                          }
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 font-bold text-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="submit"
                  className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl hover:bg-emerald-800 transition cursor-pointer"
                >
                  Save & Publish Live Rates
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* WhatsApp Alert Subscription Modal */}
      {showAlertModal && (
        <div
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowAlertModal(false)}
        >
          <div
            className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-2xl flex flex-col max-w-[320px] w-full text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">WhatsApp Mandi Bhav Alerts</h3>
            <p className="text-xs text-slate-500 mb-4">Receive daily morning crop auction rates directly on WhatsApp</p>

            <form onSubmit={handleAlertSubscribe} className="space-y-3 text-xs">
              <input
                type="tel"
                required
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                placeholder="Enter 10-digit WhatsApp Number"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-emerald-600"
              />
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl transition cursor-pointer"
              >
                {alertSubscribed ? "✓ Subscribed!" : "Subscribe Now"}
              </button>
            </form>

            <button
              onClick={() => setShowAlertModal(false)}
              className="mt-3 text-xs text-slate-400 hover:text-slate-600 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 sm:py-10 px-4 sm:px-8 text-xs border-t border-slate-800">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6 text-center sm:text-left">
          <div>
            <p className="text-white font-black text-base tracking-tight">Chawla Trading Company</p>
            <p className="text-slate-400 mt-1">Proprietor: Hari Krishan Chawla (Honey)</p>
            <p className="text-slate-400">Shop 58-B, Dhan Mandi, Gajsinghpur, Rajasthan 335024</p>
            <p className="text-emerald-400 font-semibold mt-1">GSTIN: 08AGSPC7684A1Z7</p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
            <a
              href="https://maps.google.com/?q=Dhan+Mandi+Gajsinghpur"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 px-4 py-2 rounded-xl border border-slate-700 transition font-bold text-center"
            >
              <span>🗺️ Google Maps Location</span>
            </a>
            <span className="text-[11px] text-slate-500">Mon - Sat: 9:00 AM - 7:00 PM</span>
          </div>
        </div>
      </footer>

    </div>
  );
}