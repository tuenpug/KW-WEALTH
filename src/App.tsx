/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AppProvider, useAppContext } from "./store";
import Navigation from "./components/Navigation";
import CashFlow from "./pages/CashFlow";
import WealthPlan from "./pages/WealthPlan";
import Tracking from "./pages/Tracking";
import Resources from "./pages/Resources";
import DCARecords from "./pages/DCARecords";
import { Trash2 } from "lucide-react";

function Header() {
  const { clearAllData } = useAppContext();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleClear = () => {
    clearAllData();
    setShowConfirm(false);
  };

  return (
    <>
      <header className="bg-white/80 backdrop-blur-2xl border-b border-white/50 sticky top-0 z-40 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-200 transform group-hover:scale-105 transition-transform duration-300 ring-2 ring-white/50">
              KW
            </div>
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-800 to-teal-700 tracking-tight font-display drop-shadow-sm">
              KW WEALTH
            </span>
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-rose-600 bg-rose-50/50 hover:bg-rose-100/80 rounded-xl transition-all duration-200 border border-rose-100 hover:shadow-sm hover:-translate-y-0.5"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">清空所有資料</span>
          </button>
        </div>
      </header>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-white/50 transform transition-all scale-100">
            <h3 className="text-xl font-bold text-gray-900 mb-3">確定要清空所有資料嗎？</h3>
            <p className="text-gray-600 text-sm mb-8 leading-relaxed">
              此操作將刪除所有的收支記錄、AI 財富增值方案以及資產追蹤數據，且無法復原。
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-6 py-2.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleClear}
                className="px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 rounded-xl transition-all shadow-lg shadow-rose-200 hover:shadow-rose-300 hover:-translate-y-0.5"
              >
                確定清空
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("cashflow");

  return (
    <AppProvider>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-emerald-50/30 font-sans text-gray-900 pb-32 selection:bg-emerald-100 selection:text-emerald-900">
        <Header />

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {activeTab === "cashflow" && <CashFlow />}
          {activeTab === "wealthplan" && <WealthPlan />}
          {activeTab === "tracking" && <Tracking />}
          {activeTab === "dca" && <DCARecords />}
          {activeTab === "resources" && <Resources />}
        </main>

        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </AppProvider>
  );
}
