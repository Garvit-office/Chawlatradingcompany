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
const WA_NUMBER = "919414506063";

export default function AdminMandiRatesPage() {
  const [rates, setRates] = useState<Record<CropKey, MandiCrop>>(DEFAULT_RATES);
  const [pin, setPin] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedBroadcast, setCopiedBroadcast] = useState(false);

  useEffect(() => {
    fetch("/api/update-rates", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.rates) {
          setRates(data.rates);
        }
        if (data.updatedAt) {
          setLastUpdated(data.updatedAt);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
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

  const resetToDefaults = () => {
    setRates(DEFAULT_RATES);
    setStatusMsg("");
    setErrorMsg("");
  };

  const buildBroadcastText = () => {
    const header = `Chawla Trading Company (58-B, Gajsinghpur Mandi)\nToday's Mandi Rates${lastUpdated ? ` (${lastUpdated})` : ""}:`;
    const lines = CROP_KEYS.map((key) => {
      const r = rates[key];
      return `• ${r.name} (${r.hindiName}): ₹${r.minRate.toLocaleString("en-IN")}–₹${r.maxRate.toLocaleString("en-IN")} (${r.change})`;
    });
    return `${header}\n${lines.join("\n")}`;
  };

  const handleCopyBroadcast = async () => {
    try {
      await navigator.clipboard.writeText(buildBroadcastText());
      setCopiedBroadcast(true);
      setTimeout(() => setCopiedBroadcast(false), 2000);
    } catch {
      setErrorMsg("Could not copy to clipboard.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMsg("");
    setErrorMsg("");

    for (const key of CROP_KEYS) {
      if (rates[key].minRate > rates[key].maxRate) {
        setErrorMsg(`${rates[key].name}: Min rate cannot be higher than Max rate.`);
        setIsSaving(false);
        return;
      }
    }

    try {
      const res = await fetch("/api/update-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: pin.trim(),
          rates,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setStatusMsg("Rates published to the live mandi board.");
        if (data.updatedAt) {
          setLastUpdated(data.updatedAt);
        } else {
          setLastUpdated(
            new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          );
        }
        setPin("");
      } else {
        setErrorMsg(data.error || "Invalid PIN or failed to save rates.");
      }
    } catch {
      setErrorMsg("Network error while saving rates.");
    } finally {
      setIsSaving(false);
    }
  };

  const waBroadcastUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(buildBroadcastText())}`;

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-stone-900 font-sans antialiased">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <Image
              src="/favicon.ico"
              alt="Chawla Trading Company"
              width={28}
              height={28}
              className="object-contain flex-shrink-0"
            />
            <div className="min-w-0">
              <span className="block font-bold text-stone-900 text-sm sm:text-base leading-tight truncate">
                Admin Panel · Mandi Rates
              </span>
              <span className="block text-[11px] text-stone-500 leading-tight truncate">
                Chawla Trading Company · Shop 58-B
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-3.5 py-2 rounded-lg transition whitespace-nowrap"
          >
            View Live Site
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-stone-100">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
                Gajsinghpur Mandi Rate Editor
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                ₹ / Quintal · {isLoading ? "Loading current rates…" : lastUpdated ? `Last updated ${lastUpdated}` : "Ready to update"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyBroadcast}
                className="text-xs font-semibold text-stone-700 bg-[#F7F8F6] border border-stone-300 hover:bg-stone-100 px-3 py-2 rounded-lg transition cursor-pointer"
              >
                {copiedBroadcast ? "Copied!" : "Copy WhatsApp Text"}
              </button>
              <a
                href={waBroadcastUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-3 py-2 rounded-lg transition"
              >
                Preview on WhatsApp
              </a>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="hidden sm:grid grid-cols-12 gap-2.5 text-[11px] font-semibold text-stone-500 uppercase tracking-wide px-1">
              <div className="col-span-4">Crop</div>
              <div className="col-span-2">Min (₹)</div>
              <div className="col-span-2">Max (₹)</div>
              <div className="col-span-2">Change</div>
              <div className="col-span-2">Trend</div>
            </div>

            {CROP_KEYS.map((key) => {
              const item = rates[key];
              return (
                <div
                  key={key}
                  className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-center bg-[#F7F8F6] sm:bg-transparent p-3 sm:p-0 rounded-xl border sm:border-0 border-stone-200"
                >
                  <div className="col-span-2 sm:col-span-4">
                    <div className="text-sm font-bold text-stone-900">{item.name}</div>
                    <div className="text-xs text-stone-500">
                      {item.hindiName} · {item.category}
                    </div>
                  </div>

                  <input
                    type="number"
                    min={0}
                    value={item.minRate}
                    onChange={(e) => updateField(key, "minRate", e.target.value)}
                    aria-label={`${item.name} minimum rate`}
                    className="sm:col-span-2 h-10 bg-white border border-stone-300 rounded-lg px-2.5 text-sm font-semibold tabular-nums focus:outline-none focus:border-emerald-700"
                  />

                  <input
                    type="number"
                    min={0}
                    value={item.maxRate}
                    onChange={(e) => updateField(key, "maxRate", e.target.value)}
                    aria-label={`${item.name} maximum rate`}
                    className="sm:col-span-2 h-10 bg-white border border-stone-300 rounded-lg px-2.5 text-sm font-semibold tabular-nums focus:outline-none focus:border-emerald-700"
                  />

                  <input
                    type="text"
                    value={item.change}
                    onChange={(e) => updateField(key, "change", e.target.value)}
                    placeholder="+₹30"
                    aria-label={`${item.name} change`}
                    className="sm:col-span-2 h-10 bg-white border border-stone-300 rounded-lg px-2.5 text-sm tabular-nums focus:outline-none focus:border-emerald-700"
                  />

                  <select
                    value={item.trend}
                    onChange={(e) => updateField(key, "trend", e.target.value)}
                    aria-label={`${item.name} trend`}
                    className="col-span-2 sm:col-span-2 h-10 bg-white border border-stone-300 rounded-lg px-2 text-sm focus:outline-none focus:border-emerald-700"
                  >
                    <option value="up">Up</option>
                    <option value="down">Down</option>
                    <option value="stable">Stable</option>
                  </select>
                </div>
              );
            })}

            <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center flex-1">
                <input
                  type="password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter Admin PIN"
                  className="sm:w-56 h-11 bg-[#F7F8F6] border border-stone-300 rounded-xl px-3.5 text-sm focus:outline-none focus:border-emerald-700 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-11 px-6 rounded-xl bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white text-sm font-semibold disabled:opacity-50 transition cursor-pointer"
                >
                  {isSaving ? "Publishing..." : "Publish Rates"}
                </button>
              </div>

              <button
                type="button"
                onClick={resetToDefaults}
                className="text-xs font-semibold text-stone-500 hover:text-stone-800 cursor-pointer self-start sm:self-center"
              >
                Reset Defaults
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
