"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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

const DEFAULT_RATES: Record<CropKey, MandiCrop> = {
  wheat: { name: "Wheat", hindiName: "गेहूँ", minRate: 2380, maxRate: 2450, change: "+₹30", trend: "up", category: "Food Grain" },
  mustard: { name: "Mustard", hindiName: "सरसों", minRate: 5500, maxRate: 5720, change: "+₹80", trend: "up", category: "Oilseed" },
  gram: { name: "Gram (Chana)", hindiName: "चना", minRate: 6050, maxRate: 6180, change: "-₹20", trend: "down", category: "Pulse" },
  guar: { name: "Guar", hindiName: "ग्वार", minRate: 5300, maxRate: 5400, change: "₹0", trend: "stable", category: "Commercial Crop" },
};

const CROP_KEYS: CropKey[] = ["wheat", "mustard", "gram", "guar"];

export default function AdminRatesPanel() {
  const [rates, setRates] = useState<Record<CropKey, MandiCrop>>(DEFAULT_RATES);
  const [pin, setPin] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/update-rates", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.rates) setRates(data.rates);
        if (data.updatedAt) setLastUpdated(data.updatedAt);
      })
      .catch(() => {});
  }, []);

  const updateField = (
    key: CropKey,
    field: "minRate" | "maxRate" | "change" | "trend",
    value: string
  ) => {
    setRates((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: field === "minRate" || field === "maxRate" ? Number(value) || 0 : value,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/update-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin.trim(), rates }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setStatusMsg("Mandi rates updated.");
        if (data.updatedAt) setLastUpdated(data.updatedAt);
        setPin("");
      } else {
        setErrorMsg(data.error || "Failed to update rates.");
      }
    } catch {
      setErrorMsg("Network error while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-stone-900">
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Image src="/favicon.ico" alt="Chawla Trading Company" width={26} height={26} />
            <div>
              <span className="block font-bold text-sm leading-tight">Admin Panel · Mandi Rates</span>
              <span className="block text-[11px] text-stone-500">Chawla Trading Company</span>
            </div>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg"
          >
            View Live Page
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-stone-100">
            <div>
              <h1 className="text-xl font-bold">Update Gajsinghpur Mandi Rates</h1>
              <p className="text-xs text-stone-500 mt-0.5">₹ / Quintal · Shop 58-B, Dhan Mandi</p>
            </div>
            {lastUpdated && <span className="text-xs text-stone-500">Updated: {lastUpdated}</span>}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <div className="hidden sm:grid grid-cols-12 gap-2 text-[11px] font-semibold text-stone-500 uppercase px-1">
              <div className="col-span-3">Crop</div>
              <div className="col-span-2">Min</div>
              <div className="col-span-2">Max</div>
              <div className="col-span-2">Change</div>
              <div className="col-span-3">Trend</div>
            </div>

            {CROP_KEYS.map((key) => (
              <div key={key} className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-center">
                <div className="col-span-2 sm:col-span-3 text-sm font-semibold">
                  {rates[key].name} <span className="text-xs text-stone-400">({rates[key].hindiName})</span>
                </div>
                <input
                  type="number"
                  value={rates[key].minRate}
                  onChange={(e) => updateField(key, "minRate", e.target.value)}
                  className="sm:col-span-2 h-10 border border-stone-300 rounded-lg px-2.5 text-sm tabular-nums"
                  aria-label={`${rates[key].name} min rate`}
                />
                <input
                  type="number"
                  value={rates[key].maxRate}
                  onChange={(e) => updateField(key, "maxRate", e.target.value)}
                  className="sm:col-span-2 h-10 border border-stone-300 rounded-lg px-2.5 text-sm tabular-nums"
                  aria-label={`${rates[key].name} max rate`}
                />
                <input
                  type="text"
                  value={rates[key].change}
                  onChange={(e) => updateField(key, "change", e.target.value)}
                  className="sm:col-span-2 h-10 border border-stone-300 rounded-lg px-2.5 text-sm tabular-nums"
                  aria-label={`${rates[key].name} change`}
                />
                <select
                  value={rates[key].trend}
                  onChange={(e) => updateField(key, "trend", e.target.value)}
                  className="col-span-2 sm:col-span-3 h-10 border border-stone-300 rounded-lg px-2 text-sm bg-white"
                  aria-label={`${rates[key].name} trend`}
                >
                  <option value="up">Up</option>
                  <option value="down">Down</option>
                  <option value="stable">Stable</option>
                </select>
              </div>
            ))}

            <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row gap-3 sm:items-center">
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter Admin PIN"
                className="flex-1 h-11 border border-stone-300 rounded-xl px-3.5 text-sm"
              />
              <button
                type="submit"
                disabled={isSaving}
                className="h-11 px-6 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {isSaving ? "Saving..." : "Publish Rates"}
              </button>
            </div>

            {statusMsg && <p className="text-xs font-semibold text-emerald-800">{statusMsg}</p>}
            {errorMsg && <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>}
          </form>
        </div>
      </main>
    </div>
  );
}
