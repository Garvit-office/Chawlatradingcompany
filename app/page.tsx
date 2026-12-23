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

  useEffect(() => {
    const savedRates = localStorage.getItem("chawla_mandi_rates");
    const savedTime = localStorage.getItem("chawla_mandi_time");

    if (savedRates) {
      try {
        const parsed = JSON.parse(savedRates);
        setMandiRates(parsed);
        setEditRates(parsed);
      } catch {
        // Ignore corrupted local cache
      }
    }

    setLastUpdated(
      savedTime ||
        new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
    );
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
        localStorage.setItem("chawla_mandi_rates", JSON.stringify(editRates));
        localStorage.setItem("chawla_mandi_time", updatedAt);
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

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-stone-900 font-sans antialiased">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center flex-shrink-0">
              <Image src="/favicon.ico" alt="Chawla Trading Company" width={22} height={22} className="object-contain" />
            </div>
            <div className="min-w-0">
              <span className="block font-bold text-stone-900 text-sm sm:text-base leading-tight truncate">
                Chawla Trading Company
              </span>
              <span className="block text-[11px] text-stone-500 leading-tight truncate">
                Shop 58-B, Gajsinghpur Dhan Mandi
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
            <a href="#mandi-bhav" className="hover:text-emerald-800 transition">Mandi Rates</a>
            <a href="#calculator" className="hover:text-emerald-800 transition">Calculator</a>
            <a href="#catalog" className="hover:text-emerald-800 transition">Seeds & Inputs</a>
            <a href="#contact" className="hover:text-emerald-800 transition">Contact</a>
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">
            <a
              href={PHONE_TEL}
              className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg transition whitespace-nowrap"
            >
              Call {PHONE_DISPLAY}
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-stone-200 bg-white px-4 py-3 flex flex-col gap-1 text-sm font-medium text-stone-700">
            <a href="#mandi-bhav" onClick={() => setMobileMenuOpen(false)} className="py-2 px-2 rounded-md hover:bg-stone-50">
              Mandi Rates
            </a>
            <a href="#calculator" onClick={() => setMobileMenuOpen(false)} className="py-2 px-2 rounded-md hover:bg-stone-50">
              Land Calculator
            </a>
            <a href="#catalog" onClick={() => setMobileMenuOpen(false)} className="py-2 px-2 rounded-md hover:bg-stone-50">
              Seeds & Inputs
            </a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-2 px-2 rounded-md hover:bg-stone-50">
              Contact
            </a>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-3">
            Grain Merchant & Commission Agent · Prop. Hari Krishan Chawla (Honey)
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-stone-900 max-w-2xl leading-[1.12]">
            Daily mandi rates, fair auction weighing, and certified farm inputs.
          </h1>
          <p className="text-stone-600 text-sm sm:text-base mt-4 max-w-xl leading-relaxed">
            Serving farmers across Gajsinghpur with transparent bidding, prompt cash/NEFT settlement, and genuine hybrid seeds and fertilizers.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#mandi-bhav"
              className="bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold px-5 py-3 rounded-lg transition"
            >
              View Today&apos;s Rates
            </a>
            <a
              href="#calculator"
              className="bg-stone-100 hover:bg-stone-200 text-stone-900 text-sm font-semibold px-5 py-3 rounded-lg transition"
            >
              Open Land Calculator
            </a>
            <a
              href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hello Chawla Trading Company, I have a query regarding today's mandi rate.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-stone-300 hover:border-stone-400 text-stone-800 text-sm font-semibold px-5 py-3 rounded-lg transition"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* Mandi Rates */}
      <section id="mandi-bhav" className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Gajsinghpur Mandi Rates</h2>
            <p className="text-sm text-stone-500 mt-1">
              मंडी भाव (₹ per Quintal) {lastUpdated ? `· Updated ${lastUpdated}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openAdminModal}
              className="text-xs font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              Update Rates
            </button>
            <button
              onClick={() => setShowAlertModal(true)}
              className="text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              WhatsApp Rate Alerts
            </button>
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="grid grid-cols-12 px-4 sm:px-6 py-3 bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase tracking-wide">
            <div className="col-span-5 sm:col-span-4">Crop</div>
            <div className="col-span-5 sm:col-span-5">Auction Range (₹ / Qtl)</div>
            <div className="col-span-2 sm:col-span-3 text-right">Change</div>
          </div>

          {(Object.keys(mandiRates) as CropKey[]).map((key) => {
            const item = mandiRates[key];
            return (
              <div
                key={key}
                className="grid grid-cols-12 items-center px-4 sm:px-6 py-4 border-b border-stone-100 last:border-b-0 hover:bg-stone-50/70 transition"
              >
                <div className="col-span-5 sm:col-span-4 pr-2">
                  <div className="font-semibold text-stone-900 text-sm sm:text-base">{item.name}</div>
                  <div className="text-xs text-stone-500">{item.hindiName} · {item.category}</div>
                </div>
                <div className="col-span-5 sm:col-span-5 font-bold text-stone-900 text-sm sm:text-lg tabular-nums">
                  ₹{item.minRate.toLocaleString("en-IN")} – ₹{item.maxRate.toLocaleString("en-IN")}
                </div>
                <div className="col-span-2 sm:col-span-3 text-right">
                  <span
                    className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                      item.trend === "up"
                        ? "bg-emerald-50 text-emerald-800"
                        : item.trend === "down"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {item.change}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-stone-500 mt-3 leading-relaxed">
          Final auction price depends on morning bidding, grain quality, and moisture content at Shop 58-B.{" "}
          <a
            href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hello, I want to confirm today's exact mandi rate for my crop.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-800 font-semibold underline underline-offset-2"
          >
            Confirm your exact rate on WhatsApp
          </a>
          .
        </p>
      </section>

      {/* Calculator */}
      <section id="calculator" className="bg-white border-y border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-stone-900">Land Input &amp; Yield Estimator</h2>
            <p className="text-sm text-stone-500 mt-1">
              Quick estimate per Bigha: Wheat (30 kg), Mustard (800 g), Gram (12 kg), Guar (1 kg).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-stone-800 mb-2">
                  1. Choose Crop (फसल चुनें)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(mandiRates) as CropKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setSelectedCrop(key)}
                      className={`p-3 rounded-lg border text-left text-sm font-medium transition cursor-pointer ${
                        selectedCrop === key
                          ? "bg-emerald-800 text-white border-emerald-800"
                          : "bg-white text-stone-700 border-stone-200 hover:border-stone-300"
                      }`}
                    >
                      <span className="block font-semibold">{mandiRates[key].name}</span>
                      <span className={`text-xs ${selectedCrop === key ? "text-emerald-100" : "text-stone-500"}`}>
                        {mandiRates[key].hindiName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="bigha-range" className="text-sm font-semibold text-stone-800">
                    2. Land Size (बीघा)
                  </label>
                  <span className="text-base font-bold text-emerald-800 tabular-nums">{bighas} Bigha</span>
                </div>
                <input
                  id="bigha-range"
                  type="range"
                  min={1}
                  max={50}
                  value={bighas}
                  onChange={(e) => setBighas(parseInt(e.target.value, 10) || 1)}
                  className="w-full accent-emerald-800 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-stone-400 mt-1">
                  <span>1 Bigha</span>
                  <span>25 Bigha</span>
                  <span>50 Bigha</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 bg-[#F7F8F6] border border-stone-200 rounded-xl p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-stone-200">
                <h3 className="font-bold text-stone-900">
                  Estimate for {bighas} Bigha · {cropData.name}
                </h3>
                <span className="text-xs font-medium text-stone-500 tabular-nums">
                  Avg Rate ₹{avgRate.toLocaleString("en-IN")} / Qtl
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 py-5 border-b border-stone-200">
                <div>
                  <span className="block text-xs text-stone-500">Seed Required</span>
                  <span className="block text-lg sm:text-xl font-bold text-stone-900 mt-0.5 tabular-nums">
                    {totalSeedReqKg} kg
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-stone-500">DAP / NPK / SSP</span>
                  <span className="block text-lg sm:text-xl font-bold text-stone-900 mt-0.5 tabular-nums">
                    {totalDAPReq} kg
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-stone-500">Urea / MOP</span>
                  <span className="block text-lg sm:text-xl font-bold text-stone-900 mt-0.5 tabular-nums">
                    {totalUreaReq} kg
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
                <div>
                  <span className="block text-xs text-stone-500">Estimated Yield</span>
                  <span className="block text-base font-bold text-stone-900 tabular-nums">
                    {estYieldQuintals} Quintals
                  </span>
                </div>
                <div className="sm:text-right">
                  <span className="block text-xs text-stone-500">Estimated Gross Value</span>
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
                  className="inline-block w-full sm:w-auto text-center bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition"
                >
                  Ask Price for This Requirement on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section id="catalog" className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Seeds &amp; Fertilizers</h2>
            <p className="text-sm text-stone-500 mt-1">
              Available at Shop 58-B. Message us to check stock and today&apos;s rate.
            </p>
          </div>

          <div className="inline-flex bg-white border border-stone-200 rounded-lg p-1 self-start">
            {(["all", "seeds", "fertilizers"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setProductCategory(cat)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold capitalize transition cursor-pointer ${
                  productCategory === cat
                    ? "bg-emerald-800 text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between hover:border-stone-300 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-bold text-stone-900 text-base leading-snug">{p.title}</h3>
                  <span className="text-[11px] font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded whitespace-nowrap">
                    {p.tag}
                  </span>
                </div>
                <p className="text-sm text-stone-600 leading-relaxed">{p.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                <span className="text-xs text-stone-500">Season: {p.season}</span>
                <a
                  href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                    `Hello Chawla Trading Company, please share the rate and availability for ${p.title}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-800 hover:text-emerald-900 underline underline-offset-2"
                >
                  Check Price
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-white border-t border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <h2 className="text-2xl font-bold text-stone-900">Trade Inquiry</h2>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">
              Send your requirement directly to Hari Krishan Chawla (Honey) on WhatsApp, or call during mandi hours.
            </p>
            <div className="mt-6 space-y-2 text-sm text-stone-700">
              <p><span className="font-semibold text-stone-900">Address:</span> Shop 58-B, Gajsinghpur Dhan Mandi</p>
              <p>
                <span className="font-semibold text-stone-900">Phone:</span>{" "}
                <a href={PHONE_TEL} className="text-emerald-800 font-semibold hover:underline">
                  {PHONE_DISPLAY}
                </a>
              </p>
            </div>
          </div>

          <form onSubmit={handleInquirySubmit} className="md:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-name" className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Your Name (नाम)
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full bg-[#F7F8F6] border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-700 focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor="inq-phone" className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Mobile Number (फोन नंबर)
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  required
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full bg-[#F7F8F6] border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-700 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="inq-msg" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Requirement (पूछताछ)
              </label>
              <textarea
                id="inq-msg"
                rows={3}
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                placeholder="Example: Pioneer 45S47 Mustard seed or DAP availability"
                className="w-full bg-[#F7F8F6] border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-700 focus:bg-white resize-none"
              />
            </div>

            <button
              type="submit"
              className="bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold px-6 py-3 rounded-lg transition cursor-pointer"
            >
              Send Inquiry via WhatsApp
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#F7F8F6] border-t border-stone-200 py-6 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <span>© {new Date().getFullYear()} Chawla Trading Company · Shop 58-B, Gajsinghpur</span>
          <span>Grain Merchant &amp; Commission Agent</span>
        </div>
      </footer>

      {/* WhatsApp Rate Alert Modal */}
      {showAlertModal && (
        <div
          className="fixed inset-0 bg-stone-950/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowAlertModal(false)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-sm p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-stone-900">Daily Rate Alerts</h3>
              <button
                onClick={() => setShowAlertModal(false)}
                className="text-stone-400 hover:text-stone-700 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-stone-600 mb-4">
              Enter your WhatsApp number to send a quick request for daily Gajsinghpur mandi updates.
            </p>
            <form onSubmit={handleAlertSubscribe} className="space-y-3">
              <input
                type="tel"
                required
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                placeholder="10-digit WhatsApp number"
                className="w-full bg-[#F7F8F6] border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
              />
              <button
                type="submit"
                className="w-full bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold py-2.5 rounded-lg transition cursor-pointer"
              >
                {alertSubscribed ? "Opening WhatsApp..." : "Request Daily Alerts"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Admin Rate Manager Modal */}
      {showAdminModal && (
        <div
          className="fixed inset-0 bg-stone-950/50 z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowAdminModal(false)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 shadow-xl w-full max-w-md my-auto max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-900">Shop 58-B Rate Manager</h3>
              <button
                onClick={() => setShowAdminModal(false)}
                className="text-stone-400 hover:text-stone-700 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveRatesSecure} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Server Passkey PIN
                </label>
                <input
                  type="password"
                  required
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Enter access PIN"
                  className="w-full bg-[#F7F8F6] border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-700"
                />
                {authError && <p className="text-rose-600 text-xs mt-1">{authError}</p>}
              </div>

              <div className="space-y-3 pt-2 border-t border-stone-100">
                {(Object.keys(editRates) as CropKey[]).map((key) => (
                  <div key={key} className="bg-[#F7F8F6] border border-stone-200 rounded-lg p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-stone-900">
                        {editRates[key].name} ({editRates[key].hindiName})
                      </span>
                      <select
                        value={editRates[key].trend}
                        onChange={(e) => handleRateFieldChange(key, "trend", e.target.value)}
                        className="text-xs border border-stone-200 rounded px-2 py-1 bg-white"
                      >
                        <option value="up">Up</option>
                        <option value="down">Down</option>
                        <option value="stable">Stable</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] text-stone-500 mb-0.5">Min (₹)</label>
                        <input
                          type="number"
                          value={editRates[key].minRate}
                          onChange={(e) => handleRateFieldChange(key, "minRate", e.target.value)}
                          className="w-full border border-stone-200 rounded px-2 py-1.5 text-xs bg-white tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-stone-500 mb-0.5">Max (₹)</label>
                        <input
                          type="number"
                          value={editRates[key].maxRate}
                          onChange={(e) => handleRateFieldChange(key, "maxRate", e.target.value)}
                          className="w-full border border-stone-200 rounded px-2 py-1.5 text-xs bg-white tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-stone-500 mb-0.5">Change</label>
                        <input
                          type="text"
                          value={editRates[key].change}
                          onChange={(e) => handleRateFieldChange(key, "change", e.target.value)}
                          placeholder="+₹20"
                          className="w-full border border-stone-200 rounded px-2 py-1.5 text-xs bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-lg transition cursor-pointer"
              >
                {isSubmitting ? "Saving..." : "Save Updated Rates"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
