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
  const [activeCropFilter, setActiveCropFilter] = useState<"all" | CropKey>("all");

  // Admin Modal
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [editRates, setEditRates] = useState<Record<CropKey, MandiCrop>>(INITIAL_MANDI_RATES);

  // Secondary Calculator
  const [bighas, setBighas] = useState<number>(5);
  const [selectedCrop, setSelectedCrop] = useState<CropKey>("wheat");

  // Secondary Catalog & UI
  const [productCategory, setProductCategory] = useState<"all" | "seeds" | "fertilizers">("all");
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [alertSubscribed, setAlertSubscribed] = useState(false);

  // Secondary Inquiry Form
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");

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

  const cropKeys = Object.keys(mandiRates) as CropKey[];
  const visibleCropKeys =
    activeCropFilter === "all" ? cropKeys : cropKeys.filter((k) => k === activeCropFilter);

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
  };

  const trendBadgeClass = (trend: MandiCrop["trend"]) =>
    trend === "up"
      ? "bg-emerald-50 text-emerald-800 border border-emerald-200/70"
      : trend === "down"
      ? "bg-rose-50 text-rose-700 border border-rose-200/70"
      : "bg-stone-100 text-stone-600 border border-stone-200/70";

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-stone-900 font-sans antialiased">
      {/* Compact Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-stone-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <a href="#mandi-bhav" className="flex items-center gap-2.5 min-w-0">
            <Image
              src="/favicon.ico"
              alt="Chawla Trading Company"
              width={26}
              height={26}
              className="object-contain flex-shrink-0"
            />
            <div className="min-w-0">
              <span className="block font-bold text-stone-900 text-sm leading-tight truncate">
                Chawla Trading · Mandi Rates
              </span>
              <span className="block text-[11px] text-stone-500 leading-tight truncate">
                58-B, Gajsinghpur · Prop. Hari Krishan Chawla (Honey)
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2 flex-shrink-0">
            <a
              href="#more-tools"
              className="hidden sm:inline-flex text-xs font-semibold text-stone-600 hover:text-emerald-800 px-2.5 py-1.5 rounded-lg transition"
            >
              More Tools
            </a>
            <a
              href={PHONE_TEL}
              className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg transition whitespace-nowrap"
            >
              Call {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </header>

      {/* Primary Section: Gajsinghpur Mandi Rates */}
      <main id="mandi-bhav" className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
              Live Auction Board · मंडी भाव (₹ / Quintal)
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-stone-900 mt-0.5">
              Gajsinghpur Mandi Rates
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              {lastUpdated ? `Last updated ${lastUpdated}` : "Loading latest rates…"} · Fair weighing &amp; quick settlement
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={openAdminModal}
              className="min-h-[40px] text-xs font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              Update Rates
            </button>
            <button
              onClick={() => setShowAlertModal(true)}
              className="min-h-[40px] text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              WhatsApp Alerts
            </button>
          </div>
        </div>

        {/* Crop Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3">
          <button
            onClick={() => setActiveCropFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeCropFilter === "all"
                ? "bg-emerald-800 text-white"
                : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
            }`}
          >
            All Crops
          </button>
          {cropKeys.map((key) => (
            <button
              key={key}
              onClick={() => setActiveCropFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                activeCropFilter === key
                  ? "bg-emerald-800 text-white"
                  : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
              }`}
            >
              {mandiRates[key].name} ({mandiRates[key].hindiName})
            </button>
          ))}
        </div>

        {/* Mobile Rate Cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:hidden">
          {visibleCropKeys.map((key) => {
            const item = mandiRates[key];
            const spread = item.maxRate - item.minRate;
            return (
              <div key={key} className="bg-white border border-stone-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-stone-900 text-base leading-tight">{item.name}</div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {item.hindiName} · {item.category} · Spread ₹{spread}
                    </div>
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums ${trendBadgeClass(item.trend)}`}>
                    {item.change}
                  </span>
                </div>
                <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <div className="font-bold text-stone-900 text-lg tabular-nums">
                    ₹{item.minRate.toLocaleString("en-IN")} – ₹{item.maxRate.toLocaleString("en-IN")}
                  </div>
                  <a
                    href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                      `Hello Chawla Trading Company, please confirm today's auction rate for ${item.name} (${item.hindiName}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg"
                  >
                    Book / Ask
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Rate Board */}
        <div className="hidden sm:block bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
          <div className="grid grid-cols-12 px-6 py-3 bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase tracking-wide">
            <div className="col-span-4">Crop</div>
            <div className="col-span-4">Auction Range (₹ / Qtl)</div>
            <div className="col-span-2 text-center">Change</div>
            <div className="col-span-2 text-right">Action</div>
          </div>

          {visibleCropKeys.map((key) => {
            const item = mandiRates[key];
            const spread = item.maxRate - item.minRate;
            return (
              <div
                key={key}
                className="grid grid-cols-12 items-center px-6 py-4 border-b border-stone-100 last:border-b-0 hover:bg-stone-50/70 transition"
              >
                <div className="col-span-4 pr-2">
                  <div className="font-semibold text-stone-900 text-base">{item.name}</div>
                  <div className="text-xs text-stone-500">
                    {item.hindiName} · {item.category} · Spread ₹{spread}
                  </div>
                </div>
                <div className="col-span-4 font-bold text-stone-900 text-xl tabular-nums">
                  ₹{item.minRate.toLocaleString("en-IN")} – ₹{item.maxRate.toLocaleString("en-IN")}
                </div>
                <div className="col-span-2 text-center">
                  <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-md tabular-nums ${trendBadgeClass(item.trend)}`}>
                    {item.change}
                  </span>
                </div>
                <div className="col-span-2 text-right">
                  <a
                    href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                      `Hello Chawla Trading Company, please confirm today's auction rate for ${item.name} (${item.hindiName}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition"
                  >
                    Ask Rate
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-stone-500 mt-3 leading-relaxed">
          Final settlement depends on morning auction bidding, moisture, and quality at Shop 58-B.{" "}
          <a
            href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hello, I want to confirm today's exact mandi rate for my crop.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-800 font-semibold underline underline-offset-2"
          >
            Confirm on WhatsApp
          </a>
          .
        </p>

        {/* Secondary Sections (Collapsed by Default to Keep Rates Front & Center) */}
        <div id="more-tools" className="mt-10 space-y-3 scroll-mt-16">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            Secondary Tools &amp; Store Info
          </p>

          <details className="bg-white border border-stone-200 rounded-xl overflow-hidden group">
            <summary className="px-4 sm:px-5 py-3.5 text-sm font-semibold text-stone-800 cursor-pointer list-none flex items-center justify-between">
              <span>Land Input &amp; Yield Estimator (Bigha)</span>
              <span className="text-xs text-stone-400 group-open:hidden">Expand</span>
              <span className="text-xs text-stone-400 hidden group-open:inline">Hide</span>
            </summary>
            <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-stone-100 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">Crop</label>
                  <div className="grid grid-cols-2 gap-2">
                    {cropKeys.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedCrop(key)}
                        className={`p-2.5 rounded-lg border text-left text-xs font-semibold cursor-pointer ${
                          selectedCrop === key
                            ? "bg-emerald-800 text-white border-emerald-800"
                            : "bg-white text-stone-700 border-stone-200"
                        }`}
                      >
                        {mandiRates[key].name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="bigha-input" className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Land Size (Bigha)
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateBighas(bighas - 1)}
                      className="w-10 h-10 rounded-lg border border-stone-300 font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      id="bigha-input"
                      type="number"
                      min={1}
                      max={100}
                      value={bighas}
                      onChange={(e) => updateBighas(parseInt(e.target.value, 10))}
                      className="flex-1 h-10 border border-stone-300 rounded-lg text-center text-sm font-bold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => updateBighas(bighas + 1)}
                      className="w-10 h-10 rounded-lg border border-stone-300 font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 bg-[#F7F8F6] border border-stone-200 rounded-xl p-4 space-y-3">
                <div className="flex items-baseline justify-between text-xs text-stone-500">
                  <span className="font-semibold text-stone-800">
                    {bighas} Bigha · {cropData.name}
                  </span>
                  <span className="tabular-nums">Avg ₹{avgRate.toLocaleString("en-IN")} / Qtl</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="block text-stone-500">Seed</span>
                    <span className="font-bold text-stone-900 tabular-nums">{totalSeedReqKg} kg</span>
                  </div>
                  <div>
                    <span className="block text-stone-500">DAP/NPK/SSP</span>
                    <span className="font-bold text-stone-900 tabular-nums">{totalDAPReq} kg</span>
                  </div>
                  <div>
                    <span className="block text-stone-500">Urea/MOP</span>
                    <span className="font-bold text-stone-900 tabular-nums">{totalUreaReq} kg</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-stone-200 text-xs">
                  <span className="font-semibold text-stone-700 tabular-nums">Est. Yield: {estYieldQuintals} Qtl</span>
                  <span className="font-bold text-emerald-800 text-sm tabular-nums">₹{estGrossIncome}</span>
                </div>
                <a
                  href={`https://wa.me/${WA_NUMBER}?text=${calcShareText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-emerald-800 text-white text-xs font-semibold py-2.5 rounded-lg"
                >
                  Send Estimate on WhatsApp
                </a>
              </div>
            </div>
          </details>

          <details className="bg-white border border-stone-200 rounded-xl overflow-hidden group">
            <summary className="px-4 sm:px-5 py-3.5 text-sm font-semibold text-stone-800 cursor-pointer list-none flex items-center justify-between">
              <span>Seeds &amp; Fertilizers Stock</span>
              <span className="text-xs text-stone-400 group-open:hidden">Expand</span>
              <span className="text-xs text-stone-400 hidden group-open:inline">Hide</span>
            </summary>
            <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-stone-100 space-y-3">
              <div className="inline-flex bg-stone-100 rounded-lg p-1">
                {(["all", "seeds", "fertilizers"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setProductCategory(cat)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                      productCategory === cat ? "bg-emerald-800 text-white" : "text-stone-600"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredProducts.map((p) => (
                  <div key={p.id} className="border border-stone-200 rounded-lg p-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-stone-900 text-xs sm:text-sm">{p.title}</h3>
                        <span className="text-[10px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">{p.tag}</span>
                      </div>
                      <p className="text-xs text-stone-600 mt-1">{p.description}</p>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                      <span className="text-stone-500">{p.season}</span>
                      <a
                        href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                          `Hello Chawla Trading Company, please share the rate and availability for ${p.title}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-emerald-800 underline underline-offset-2"
                      >
                        Check Price
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </details>

          <details className="bg-white border border-stone-200 rounded-xl overflow-hidden group">
            <summary className="px-4 sm:px-5 py-3.5 text-sm font-semibold text-stone-800 cursor-pointer list-none flex items-center justify-between">
              <span>Trade Inquiry &amp; Shop Details</span>
              <span className="text-xs text-stone-400 group-open:hidden">Expand</span>
              <span className="text-xs text-stone-400 hidden group-open:inline">Hide</span>
            </summary>
            <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-stone-100 grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-5 text-xs sm:text-sm text-stone-700 space-y-1.5">
                <p><span className="font-semibold text-stone-900">Shop:</span> 58-B, Gajsinghpur Dhan Mandi</p>
                <p>
                  <span className="font-semibold text-stone-900">Phone:</span>{" "}
                  <a href={PHONE_TEL} className="text-emerald-800 font-semibold underline underline-offset-2">
                    {PHONE_DISPLAY}
                  </a>
                </p>
              </div>
              <form onSubmit={handleInquirySubmit} className="md:col-span-7 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="Your Name (नाम)"
                    className="h-10 bg-[#F7F8F6] border border-stone-200 rounded-lg px-3 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    placeholder="Mobile Number"
                    className="h-10 bg-[#F7F8F6] border border-stone-200 rounded-lg px-3 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder="Requirement (e.g., Pioneer 45S47 Mustard or DAP)"
                  className="w-full bg-[#F7F8F6] border border-stone-200 rounded-lg p-3 text-sm resize-none"
                />
                <button
                  type="submit"
                  className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg cursor-pointer"
                >
                  Send Inquiry on WhatsApp
                </button>
              </form>
            </div>
          </details>
        </div>
      </main>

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
              {cropKeys.map((key) => (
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
