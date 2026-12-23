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

const CROP_CALC_DATA: Record<
  CropKey,
  { seedPerBighaKg: number; dAPPerBigha: number; ureaPerBigha: number; yieldPerBigha: number }
> = {
  wheat: { seedPerBighaKg: 30, dAPPerBigha: 12.5, ureaPerBigha: 25, yieldPerBigha: 12 },
  mustard: { seedPerBighaKg: 0.8, dAPPerBigha: 8, ureaPerBigha: 15, yieldPerBigha: 6 },
  gram: { seedPerBighaKg: 12, dAPPerBigha: 10, ureaPerBigha: 5, yieldPerBigha: 5 },
  guar: { seedPerBighaKg: 1, dAPPerBigha: 6, ureaPerBigha: 4, yieldPerBigha: 4 },
};

interface Product {
  id: string;
  title: string;
  category: "seeds" | "fertilizers";
  season: "Rabi" | "Kharif" | "All Seasons";
  description: string;
  tag: string;
}

const PRODUCTS: Product[] = [
  {
    id: "p1",
    title: "Pioneer 45S47 Hybrid Mustard Seed",
    category: "seeds",
    season: "Rabi",
    description: "High oil-content hybrid mustard with bold grains, strong branching, and frost resistance.",
    tag: "Popular",
  },
  {
    id: "p2",
    title: "Advanta 414 & 427 Mustard Seeds",
    category: "seeds",
    season: "Rabi",
    description: "Known for high pod density, strong disease tolerance, and consistent yield per Bigha.",
    tag: "High Yield",
  },
  {
    id: "p3",
    title: "Shreeram & Rashi Hybrid Seeds",
    category: "seeds",
    season: "Rabi",
    description: "Certified Wheat, Chana, and Mustard varieties with high germination rate.",
    tag: "Certified",
  },
  {
    id: "p4",
    title: "Tata Agriculture & Pioneer Range",
    category: "seeds",
    season: "All Seasons",
    description: "Original seed varieties built for drought resilience and pest tolerance.",
    tag: "Genuine",
  },
  {
    id: "p5",
    title: "IFFCO / KRIBHCO DAP & NPK",
    category: "fertilizers",
    season: "All Seasons",
    description: "Balanced DAP (18:46:0) and NPK mixtures to support early root development.",
    tag: "Fertilizer",
  },
  {
    id: "p6",
    title: "Urea, MOP & SSP",
    category: "fertilizers",
    season: "All Seasons",
    description: "Neem-coated Urea, Muriate of Potash (MOP), and Single Super Phosphate for healthy tillering.",
    tag: "Soil Input",
  },
];

const PHONE_DISPLAY = "+91 94145 06063";
const PHONE_TEL = "tel:+919414506063";
const WA_NUMBER = "919414506063";

export default function ChawlaTradingWebsite() {
  const [mandiRates, setMandiRates] = useState<Record<CropKey, MandiCrop>>(INITIAL_MANDI_RATES);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  // Admin Modal
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [editRates, setEditRates] = useState<Record<CropKey, MandiCrop>>(INITIAL_MANDI_RATES);

  // Calculator
  const [bighas, setBighas] = useState<number>(5);
  const [selectedCrop, setSelectedCrop] = useState<CropKey>("wheat");

  // Catalog & UI
  const [productCategory, setProductCategory] = useState<"all" | "seeds" | "fertilizers">("all");
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [alertSubscribed, setAlertSubscribed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Inquiry Form
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquirySent, setInquirySent] = useState(false);

  useEffect(() => {
    fetch("/api/update-rates", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.rates) {
          setMandiRates(data.rates);
          setEditRates(data.rates);
        }
        if (data.updatedAt) {
          setLastUpdated(data.updatedAt);
        }
      })
      .catch(() => {
        setLastUpdated(
          new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        );
      });
  }, []);

  const openAdminModal = () => {
    setEditRates(mandiRates);
    setAuthError("");
    setAdminKey("");
    setShowAdminModal(true);
  };

  const handleSaveRatesSecure = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuthError("");

    try {
      const res = await fetch("/api/update-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: adminKey,
          rates: editRates,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const updatedAt =
          data.updatedAt ||
          new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });
        setMandiRates(editRates);
        setLastUpdated(updatedAt);
        setShowAdminModal(false);
        setAdminKey("");
      } else {
        setAuthError(data.error || "Invalid PIN. Please try again.");
      }
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRateFieldChange = (
    key: CropKey,
    field: "minRate" | "maxRate" | "change" | "trend",
    value: string
  ) => {
    setEditRates((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: field === "minRate" || field === "maxRate" ? Number(value) || 0 : value,
      },
    }));
  };

  const updateBighas = (next: number) => {
    if (Number.isNaN(next)) return;
    setBighas(Math.min(100, Math.max(1, next)));
  };

  const cropData = mandiRates[selectedCrop];
  const avgRate = Math.round((cropData.minRate + cropData.maxRate) / 2);
  const calcData = CROP_CALC_DATA[selectedCrop];

  const totalSeedReqKg = (bighas * calcData.seedPerBighaKg).toFixed(1);
  const totalDAPReq = (bighas * calcData.dAPPerBigha).toFixed(1);
  const totalUreaReq = (bighas * calcData.ureaPerBigha).toFixed(1);
  const estYieldQuintals = (bighas * calcData.yieldPerBigha).toFixed(1);
  const estGrossIncome = (parseFloat(estYieldQuintals) * avgRate).toLocaleString("en-IN");

  const calcShareText = encodeURIComponent(
    `Hello Chawla Trading Company, for ${bighas} Bigha of ${cropData.name}:\n- Seed: ${totalSeedReqKg} kg\n- DAP/NPK/SSP: ${totalDAPReq} kg\n- Urea/MOP: ${totalUreaReq} kg\n- Est. Yield: ${estYieldQuintals} Quintals (Approx ₹${estGrossIncome})`
  );

  const filteredProducts = PRODUCTS.filter(
    (p) => productCategory === "all" || p.category === productCategory
  );

  const handleAlertSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = whatsappPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) return;

    const msg = encodeURIComponent(
      `Hello, please add my number (${cleanPhone}) for daily Gajsinghpur Mandi rate updates.`
    );
    window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, "_blank", "noopener,noreferrer");
    setAlertSubscribed(true);
    setTimeout(() => {
      setAlertSubscribed(false);
      setShowAlertModal(false);
      setWhatsappPhone("");
    }, 1800);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = encodeURIComponent(
      `Trade Inquiry - Chawla Trading Company\nName: ${inquiryName}\nPhone: ${inquiryPhone}\nRequirement: ${inquiryMessage || "General inquiry"}`
    );
    window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer");
    setInquiryName("");
    setInquiryPhone("");
    setInquiryMessage("");
    setInquirySent(true);
    setTimeout(() => setInquirySent(false), 3000);
  };

  const trendBadgeClass = (trend: MandiCrop["trend"]) =>
    trend === "up"
      ? "bg-emerald-50 text-emerald-800 border border-emerald-200/70"
      : trend === "down"
      ? "bg-rose-50 text-rose-700 border border-rose-200/70"
      : "bg-stone-100 text-stone-600 border border-stone-200/70";

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-stone-900 font-sans antialiased">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-stone-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="#" className="flex items-center gap-2.5 min-w-0">
            <Image
              src="/favicon.ico"
              alt="Chawla Trading Company"
              width={28}
              height={28}
              className="object-contain flex-shrink-0"
            />
            <div className="min-w-0">
              <span className="block font-bold text-stone-900 text-sm sm:text-base leading-tight truncate">
                Chawla Trading Company
              </span>
              <span className="block text-[11px] text-stone-500 leading-tight truncate">
                Shop 58-B, Gajsinghpur Mandi
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
            <a href="#mandi-bhav" className="hover:text-emerald-800 transition">Mandi Rates</a>
            <a href="#calculator" className="hover:text-emerald-800 transition">Calculator</a>
            <a href="#catalog" className="hover:text-emerald-800 transition">Seeds &amp; Inputs</a>
            <a href="#contact" className="hover:text-emerald-800 transition">Contact</a>
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">
            <a
              href={PHONE_TEL}
              className="hidden md:inline-flex bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold px-4 py-2 rounded-lg transition whitespace-nowrap"
            >
              Call {PHONE_DISPLAY}
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden min-h-[40px] px-3 rounded-lg border border-stone-200 text-sm font-semibold text-stone-700 active:bg-stone-100"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-stone-200 bg-white px-4 py-2 flex flex-col text-sm font-medium text-stone-800 shadow-lg">
            <a href="#mandi-bhav" onClick={() => setMobileMenuOpen(false)} className="py-3.5 border-b border-stone-100">
              Mandi Rates (मंडी भाव)
            </a>
            <a href="#calculator" onClick={() => setMobileMenuOpen(false)} className="py-3.5 border-b border-stone-100">
              Land Calculator
            </a>
            <a href="#catalog" onClick={() => setMobileMenuOpen(false)} className="py-3.5 border-b border-stone-100">
              Seeds &amp; Fertilizers
            </a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-3.5">
              Trade Inquiry
            </a>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2.5">
            Prop. Hari Krishan Chawla (Honey)
          </p>
          <h1 className="text-2xl sm:text-5xl font-bold tracking-tight text-stone-900 max-w-2xl leading-[1.15]">
            Daily mandi rates, fair weighing, and certified farm inputs.
          </h1>
          <p className="text-stone-600 text-sm sm:text-base mt-3 max-w-xl leading-relaxed">
            Grain merchant &amp; commission agent in Gajsinghpur. Transparent bidding, quick cash/NEFT settlement, and genuine hybrid seeds.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            <a
              href="#mandi-bhav"
              className="w-full sm:w-auto text-center bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white text-sm font-semibold px-5 py-3.5 rounded-xl transition"
            >
              View Today&apos;s Rates
            </a>
            <a
              href="#calculator"
              className="w-full sm:w-auto text-center bg-stone-100 hover:bg-stone-200 active:bg-stone-300 text-stone-900 text-sm font-semibold px-5 py-3.5 rounded-xl transition"
            >
              Open Land Calculator
            </a>
          </div>
        </div>
      </section>

      {/* Mandi Rates (Primary, always visible) */}
      <section id="mandi-bhav" className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 scroll-mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900">Gajsinghpur Mandi Rates</h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              मंडी भाव (₹ / Quintal) {lastUpdated ? `· Updated ${lastUpdated}` : ""}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              onClick={openAdminModal}
              className="min-h-[40px] text-xs font-semibold text-stone-700 bg-white border border-stone-300 active:bg-stone-100 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              Update Rates
            </button>
            <button
              onClick={() => setShowAlertModal(true)}
              className="min-h-[40px] text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 active:bg-emerald-100 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              WhatsApp Alerts
            </button>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:hidden">
          {(Object.keys(mandiRates) as CropKey[]).map((key) => {
            const item = mandiRates[key];
            return (
              <div key={key} className="bg-white border border-stone-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-stone-900 text-base leading-tight">{item.name}</div>
                  <div className="text-xs text-stone-500 mt-0.5">
                    {item.hindiName} · {item.category}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-bold text-stone-900 text-base tabular-nums">
                    ₹{item.minRate.toLocaleString("en-IN")} – ₹{item.maxRate.toLocaleString("en-IN")}
                  </div>
                  <span className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums ${trendBadgeClass(item.trend)}`}>
                    {item.change}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop / Tablet Table */}
        <div className="hidden sm:block bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="grid grid-cols-12 px-6 py-3 bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase tracking-wide">
            <div className="col-span-4">Crop</div>
            <div className="col-span-5">Auction Range (₹ / Qtl)</div>
            <div className="col-span-3 text-right">Change</div>
          </div>

          {(Object.keys(mandiRates) as CropKey[]).map((key) => {
            const item = mandiRates[key];
            return (
              <div
                key={key}
                className="grid grid-cols-12 items-center px-6 py-4 border-b border-stone-100 last:border-b-0 hover:bg-stone-50/70 transition"
              >
                <div className="col-span-4 pr-2">
                  <div className="font-semibold text-stone-900 text-base">{item.name}</div>
                  <div className="text-xs text-stone-500">{item.hindiName} · {item.category}</div>
                </div>
                <div className="col-span-5 font-bold text-stone-900 text-lg tabular-nums">
                  ₹{item.minRate.toLocaleString("en-IN")} – ₹{item.maxRate.toLocaleString("en-IN")}
                </div>
                <div className="col-span-3 text-right">
                  <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums ${trendBadgeClass(item.trend)}`}>
                    {item.change}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-stone-500 mt-3 leading-relaxed">
          Actual payout depends on morning auction bidding, grain quality, and moisture content at Shop 58-B.{" "}
          <a
            href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hello, I want to confirm today's exact mandi rate for my crop.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-800 font-semibold underline underline-offset-2"
          >
            Confirm rate on WhatsApp
          </a>
          .
        </p>
      </section>

      {/* Expandable Calculator */}
      <section id="calculator" className="bg-white border-y border-stone-200 scroll-mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <details className="group">
            <summary className="list-none cursor-pointer flex items-center justify-between gap-4 py-1">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900">Land Input &amp; Yield Estimator</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  Per Bigha: Wheat (30 kg), Mustard (800 g), Gram (12 kg), Guar (1 kg).
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex-shrink-0 group-open:hidden">
                Expand
              </span>
              <span className="text-xs font-semibold text-stone-600 bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-lg flex-shrink-0 hidden group-open:inline">
                Collapse
              </span>
            </summary>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start pt-6 mt-5 border-t border-stone-100">
              <div className="md:col-span-5 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-stone-800 mb-2">
                    1. Choose Crop (फसल चुनें)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(mandiRates) as CropKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedCrop(key)}
                        className={`min-h-[56px] p-3 rounded-xl border text-left transition cursor-pointer ${
                          selectedCrop === key
                            ? "bg-emerald-800 text-white border-emerald-800"
                            : "bg-white text-stone-700 border-stone-200 active:bg-stone-50"
                        }`}
                      >
                        <span className="block text-sm font-semibold leading-tight">{mandiRates[key].name}</span>
                        <span className={`block text-xs mt-0.5 ${selectedCrop === key ? "text-emerald-100" : "text-stone-500"}`}>
                          {mandiRates[key].hindiName}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="bigha-input" className="block text-sm font-semibold text-stone-800 mb-2">
                    2. Land Size (बीघा)
                  </label>
                  <div className="flex items-center gap-2 mb-3">
                    <button
                      type="button"
                      onClick={() => updateBighas(bighas - 1)}
                      aria-label="Decrease Bighas"
                      className="w-12 h-12 rounded-xl border border-stone-300 bg-white text-xl font-bold text-stone-800 active:bg-stone-100 cursor-pointer flex-shrink-0"
                    >
                      −
                    </button>
                    <div className="relative flex-1">
                      <input
                        id="bigha-input"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={100}
                        value={bighas}
                        onChange={(e) => updateBighas(parseInt(e.target.value, 10))}
                        className="w-full h-12 rounded-xl border border-stone-300 bg-white text-center text-base font-bold text-emerald-900 tabular-nums focus:outline-none focus:border-emerald-700"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-stone-400 pointer-events-none">
                        Bigha
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateBighas(bighas + 1)}
                      aria-label="Increase Bighas"
                      className="w-12 h-12 rounded-xl border border-stone-300 bg-white text-xl font-bold text-stone-800 active:bg-stone-100 cursor-pointer flex-shrink-0"
                    >
                      +
                    </button>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={50}
                    value={Math.min(50, bighas)}
                    onChange={(e) => updateBighas(parseInt(e.target.value, 10) || 1)}
                    className="w-full accent-emerald-800 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-stone-400 mt-1">
                    <span>1</span>
                    <span>25</span>
                    <span>50+</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 bg-[#F7F8F6] border border-stone-200 rounded-2xl p-4 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3.5 border-b border-stone-200">
                  <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                    {bighas} Bigha · {cropData.name}
                  </h3>
                  <span className="text-xs font-medium text-stone-500 tabular-nums">
                    Avg ₹{avgRate.toLocaleString("en-IN")} / Qtl
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-4 py-4 border-b border-stone-200">
                  <div>
                    <span className="block text-[11px] text-stone-500">Seed</span>
                    <span className="block text-base sm:text-xl font-bold text-stone-900 mt-0.5 tabular-nums">
                      {totalSeedReqKg} kg
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-stone-500">DAP/NPK/SSP</span>
                    <span className="block text-base sm:text-xl font-bold text-stone-900 mt-0.5 tabular-nums">
                      {totalDAPReq} kg
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-stone-500">Urea/MOP</span>
                    <span className="block text-base sm:text-xl font-bold text-stone-900 mt-0.5 tabular-nums">
                      {totalUreaReq} kg
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-4">
                  <div>
                    <span className="block text-[11px] text-stone-500">Est. Yield</span>
                    <span className="block text-base font-bold text-stone-900 tabular-nums">
                      {estYieldQuintals} Qtl
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-stone-500">Est. Gross Value</span>
                    <span className="block text-xl font-bold text-emerald-800 tabular-nums">
                      ₹{estGrossIncome}
                    </span>
                  </div>
                </div>

                <div className="mt-5">
                  <a
                    href={`https://wa.me/${WA_NUMBER}?text=${calcShareText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white text-sm font-semibold px-4 py-3.5 rounded-xl transition"
                  >
                    Send Estimate on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </details>
        </div>
      </section>

      {/* Expandable Catalog */}
      <section id="catalog" className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 scroll-mt-16">
        <details className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 group">
          <summary className="list-none cursor-pointer flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900">Seeds &amp; Fertilizers</h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                Available at Shop 58-B. Tap Check Price for today&apos;s rate.
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex-shrink-0 group-open:hidden">
              Expand
            </span>
            <span className="text-xs font-semibold text-stone-600 bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-lg flex-shrink-0 hidden group-open:inline">
              Collapse
            </span>
          </summary>

          <div className="pt-5 mt-5 border-t border-stone-100">
            <div className="inline-flex bg-[#F7F8F6] border border-stone-200 rounded-xl p-1 mb-4 overflow-x-auto max-w-full">
              {(["all", "seeds", "fertilizers"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProductCategory(cat)}
                  className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition cursor-pointer whitespace-nowrap ${
                    productCategory === cat
                      ? "bg-emerald-800 text-white"
                      : "text-stone-600 active:bg-stone-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-[#F7F8F6] border border-stone-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <h3 className="font-bold text-stone-900 text-sm sm:text-base leading-snug">{p.title}</h3>
                      <span className="text-[11px] font-medium text-stone-600 bg-white border border-stone-200 px-2 py-0.5 rounded whitespace-nowrap flex-shrink-0">
                        {p.tag}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{p.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
                    <span className="text-xs text-stone-500">{p.season}</span>
                    <a
                      href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                        `Hello Chawla Trading Company, please share the rate and availability for ${p.title}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-800 bg-white border border-emerald-200 px-3 py-1.5 rounded-lg active:bg-emerald-100"
                    >
                      Check Price
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </details>
      </section>

      {/* Trade Inquiry (Always Expanded, No Collapse/Expand Toggle) */}
      <section id="contact" className="bg-white border-t border-stone-200 scroll-mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5">
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900">Trade Inquiry</h2>
              <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                Send your requirement directly to Hari Krishan Chawla (Honey) on WhatsApp, or call during mandi hours.
              </p>
              <div className="mt-5 space-y-2 text-sm text-stone-700">
                <p><span className="font-semibold text-stone-900">Shop:</span> 58-B, Gajsinghpur Dhan Mandi</p>
                <p>
                  <span className="font-semibold text-stone-900">Phone:</span>{" "}
                  <a href={PHONE_TEL} className="text-emerald-800 font-semibold underline underline-offset-2">
                    {PHONE_DISPLAY}
                  </a>
                </p>
                <p>
                  <span className="font-semibold text-stone-900">GSTIN:</span>{" "}
                  <span className="font-mono text-xs text-stone-700">08AGSPC7684A1Z7</span>
                </p>
              </div>
            </div>

            <form onSubmit={handleInquirySubmit} className="md:col-span-7 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-stone-700 mb-1">
                    Your Name (नाम)
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full h-12 bg-[#F7F8F6] border border-stone-200 rounded-xl px-3.5 text-base text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-700 focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="inq-phone" className="block text-xs font-semibold text-stone-700 mb-1">
                    Mobile Number (फोन नंबर)
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    inputMode="tel"
                    required
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    placeholder="10-digit number"
                    className="w-full h-12 bg-[#F7F8F6] border border-stone-200 rounded-xl px-3.5 text-base text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-700 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-msg" className="block text-xs font-semibold text-stone-700 mb-1">
                  Requirement (पूछताछ)
                </label>
                <textarea
                  id="inq-msg"
                  rows={3}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder="Example: Pioneer 45S47 Mustard seed or DAP availability"
                  className="w-full bg-[#F7F8F6] border border-stone-200 rounded-xl p-3.5 text-base text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-700 focus:bg-white resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white text-sm font-semibold px-6 py-3.5 rounded-xl transition cursor-pointer"
                >
                  Send Inquiry on WhatsApp
                </button>
                {inquirySent && (
                  <span className="text-xs font-semibold text-emerald-800">
                    WhatsApp inquiry opened.
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Professional Footer */}
      <footer className="bg-stone-950 text-stone-300 border-t border-stone-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-stone-800">
            {/* Brand & Shop Address */}
            <div className="md:col-span-4 space-y-3.5">
              <a href="#" className="inline-flex items-center gap-2.5">
                <Image
                  src="/favicon.ico"
                  alt="Chawla Trading Company"
                  width={30}
                  height={30}
                  className="object-contain flex-shrink-0"
                />
                <div>
                  <span className="block font-bold text-white text-base leading-tight">
                    Chawla Trading Company
                  </span>
                  <span className="block text-[11px] text-emerald-400 leading-tight">
                    Grain Merchant &amp; Commission Agent
                  </span>
                </div>
              </a>

              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                Proprietor: <span className="text-stone-200 font-medium">Hari Krishan Chawla (Honey)</span>.
                Transparent mandi auctions, accurate weighing, timely settlement, and certified seeds.
              </p>

              <div className="text-xs sm:text-sm text-stone-300 space-y-1.5 pt-1">
                <p>
                  <span className="text-stone-500">Shop No.:</span>{" "}
                  <span className="font-semibold text-white">58-B, Dhan Mandi</span>
                </p>
                <p>
                  <span className="text-stone-500">Address:</span>{" "}
                  Gajsinghpur, Dist. Sri Ganganagar, Rajasthan – 335024
                </p>
                <p>
                  <span className="text-stone-500">GSTIN:</span>{" "}
                  <span className="font-mono text-xs text-stone-200">08AGSPC7684A1Z7</span>
                </p>
              </div>
            </div>

            {/* Quick Links & Contact */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Direct Contact
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href={PHONE_TEL}
                    className="text-white hover:text-emerald-400 font-semibold transition"
                  >
                    {PHONE_DISPLAY}
                  </a>
                  <span className="block text-[11px] text-stone-500">Call / WhatsApp Desk</span>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hello Chawla Trading Company, please share today's Gajsinghpur mandi rates.")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-stone-300 hover:text-emerald-400 transition"
                  >
                    WhatsApp Rate Desk →
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=58-B+Dhan+Mandi+Gajsinghpur+Rajasthan+335024"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-stone-300 hover:text-emerald-400 transition"
                  >
                    Open in Google Maps →
                  </a>
                </li>
              </ul>

              <div className="pt-2 text-xs text-stone-500 space-y-0.5">
                <p className="text-stone-400 font-medium">Mandi Hours</p>
                <p>Mon–Sat: 7:00 AM – 7:00 PM</p>
                <p>Auction: Morning session</p>
              </div>
            </div>

            {/* Quick Inquiry / Rate Callback Input Box */}
            <div className="md:col-span-5">
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 sm:p-5">
                <h3 className="text-sm font-bold text-white">Quick Rate or Trade Callback</h3>
                <p className="text-xs text-stone-400 mt-1">
                  Enter your number and crop/seed need to send a pre-filled WhatsApp inquiry.
                </p>

                <form onSubmit={handleInquirySubmit} className="mt-3.5 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      placeholder="Your Name (नाम)"
                      aria-label="Your Name"
                      className="h-10 bg-stone-950 border border-stone-700 rounded-xl px-3 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="tel"
                      inputMode="tel"
                      required
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      placeholder="Mobile / WhatsApp"
                      aria-label="Mobile Number"
                      className="h-10 bg-stone-950 border border-stone-700 rounded-xl px-3 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      placeholder="Crop rate, Mustard seed, DAP..."
                      aria-label="Requirement"
                      className="flex-1 h-10 bg-stone-950 border border-stone-700 rounded-xl px-3 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer"
                    >
                      Send WhatsApp
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-stone-500">
            <p>© {new Date().getFullYear()} Chawla Trading Company. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#mandi-bhav" className="hover:text-stone-300 transition">Mandi Rates</a>
              <a href="#calculator" className="hover:text-stone-300 transition">Calculator</a>
              <a href="#catalog" className="hover:text-stone-300 transition">Seeds &amp; Inputs</a>
              <button
                type="button"
                onClick={openAdminModal}
                className="hover:text-stone-300 transition cursor-pointer"
              >
                Admin Update
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* WhatsApp Alerts Modal */}
      {showAlertModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-sm w-full p-5 shadow-xl">
            <h3 className="font-bold text-stone-900 text-base">Daily WhatsApp Mandi Alerts</h3>
            <p className="text-xs text-stone-500 mt-1">
              Get morning Gajsinghpur auction updates for wheat, mustard, gram, and guar.
            </p>
            {alertSubscribed ? (
              <p className="text-sm font-semibold text-emerald-800 py-4">Opening WhatsApp…</p>
            ) : (
              <form onSubmit={handleAlertSubscribe} className="mt-4 space-y-3">
                <input
                  type="tel"
                  required
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  placeholder="Enter 10-digit WhatsApp number"
                  className="w-full h-11 border border-stone-300 rounded-xl px-3.5 text-sm focus:outline-none focus:border-emerald-700"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAlertModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-stone-600 rounded-lg hover:bg-stone-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 cursor-pointer"
                  >
                    Subscribe
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Admin Rates Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-xl w-full p-5 shadow-xl my-8">
            <h3 className="font-bold text-stone-900 text-base">Update Mandi Rates</h3>
            <form onSubmit={handleSaveRatesSecure} className="mt-4 space-y-3">
              {(Object.keys(editRates) as CropKey[]).map((key) => (
                <div key={key} className="grid grid-cols-12 gap-2 items-center text-xs">
                  <span className="col-span-3 font-semibold text-stone-800">{editRates[key].name}</span>
                  <input
                    type="number"
                    value={editRates[key].minRate}
                    onChange={(e) => handleRateFieldChange(key, "minRate", e.target.value)}
                    placeholder="Min"
                    className="col-span-2 h-9 border border-stone-300 rounded-lg px-2"
                  />
                  <input
                    type="number"
                    value={editRates[key].maxRate}
                    onChange={(e) => handleRateFieldChange(key, "maxRate", e.target.value)}
                    placeholder="Max"
                    className="col-span-2 h-9 border border-stone-300 rounded-lg px-2"
                  />
                  <input
                    type="text"
                    value={editRates[key].change}
                    onChange={(e) => handleRateFieldChange(key, "change", e.target.value)}
                    placeholder="+₹20"
                    className="col-span-2 h-9 border border-stone-300 rounded-lg px-2"
                  />
                  <select
                    value={editRates[key].trend}
                    onChange={(e) => handleRateFieldChange(key, "trend", e.target.value)}
                    className="col-span-3 h-9 border border-stone-300 rounded-lg px-1.5 bg-white"
                  >
                    <option value="up">Up</option>
                    <option value="down">Down</option>
                    <option value="stable">Stable</option>
                  </select>
                </div>
              ))}
              <input
                type="password"
                required
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Admin PIN"
                className="w-full h-11 border border-stone-300 rounded-xl px-3.5 text-sm mt-2"
              />
              {authError && <p className="text-xs text-rose-600 font-medium">{authError}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 rounded-lg hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Saving..." : "Save Rates"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
