import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Calculator,
  TrendingUp,
  Search,
  Calendar,
  DollarSign,
  Percent,
  ArrowRight,
  Library,
  Clock,
} from "lucide-react";

function InterestCalculator() {
  const [principal, setPrincipal] = useState<string>("");
  const [monthlyInterest, setMonthlyInterest] = useState<string>("");
  const [annualInterest, setAnnualInterest] = useState<string>("");
  const [annualRate, setAnnualRate] = useState<string>("");
  const [years, setYears] = useState<string>("");
  const [totalReturn, setTotalReturn] = useState<string>("");

  const [lastEdited, setLastEdited] = useState<
    "monthly" | "annual" | "rate" | null
  >(null);

  // Calculate total return whenever relevant fields change
  useEffect(() => {
    const p = Number(principal);
    const r = Number(annualRate);
    const y = Number(years);

    if (p > 0 && r > 0 && y > 0) {
      // Compound Interest Formula: A = P(1 + r/n)^(nt)
      // Assuming annual compounding: A = P(1 + r/100)^t
      // Total Return = A - P
      const amount = p * Math.pow(1 + r / 100, y);
      const ret = amount - p;
      setTotalReturn(ret.toFixed(2));
    } else {
      setTotalReturn("");
    }
  }, [principal, annualRate, years]);

  const handlePrincipalChange = (val: string) => {
    setPrincipal(val);
    const p = Number(val);
    if (!p) return;

    if (lastEdited === "rate" && annualRate) {
      const r = Number(annualRate);
      const aInt = p * (r / 100);
      setAnnualInterest(aInt.toFixed(2));
      setMonthlyInterest((aInt / 12).toFixed(2));
    } else if (lastEdited === "annual" && annualInterest) {
      const aInt = Number(annualInterest);
      setAnnualRate(((aInt / p) * 100).toFixed(2));
      setMonthlyInterest((aInt / 12).toFixed(2));
    } else if (lastEdited === "monthly" && monthlyInterest) {
      const mInt = Number(monthlyInterest);
      const aInt = mInt * 12;
      setAnnualInterest(aInt.toFixed(2));
      setAnnualRate(((aInt / p) * 100).toFixed(2));
    }
  };

  const handleMonthlyChange = (val: string) => {
    setMonthlyInterest(val);
    setLastEdited("monthly");
    const mInt = Number(val);
    const p = Number(principal);
    if (!isNaN(mInt)) {
      const aInt = mInt * 12;
      setAnnualInterest(aInt.toFixed(2));
      if (p > 0) {
        setAnnualRate(((aInt / p) * 100).toFixed(2));
      }
    }
  };

  const handleAnnualChange = (val: string) => {
    setAnnualInterest(val);
    setLastEdited("annual");
    const aInt = Number(val);
    const p = Number(principal);
    if (!isNaN(aInt)) {
      setMonthlyInterest((aInt / 12).toFixed(2));
      if (p > 0) {
        setAnnualRate(((aInt / p) * 100).toFixed(2));
      }
    }
  };

  const handleRateChange = (val: string) => {
    setAnnualRate(val);
    setLastEdited("rate");
    const r = Number(val);
    const p = Number(principal);
    if (!isNaN(r) && p > 0) {
      const aInt = p * (r / 100);
      setAnnualInterest(aInt.toFixed(2));
      setMonthlyInterest((aInt / 12).toFixed(2));
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-lg border border-white/20 relative overflow-hidden group hover:shadow-xl transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <div className="flex items-center gap-4 mb-8 relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-200">
          <Calculator className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">年厘率計算器</h2>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            輸入本金及任意一項利息資料，自動計算其餘數值
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
        <div className="space-y-6">
          <div className="group/input">
            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
              本金 (Principal)
            </label>
            <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-emerald-500" />
              </div>
              <input
                type="number"
                value={principal}
                onChange={(e) => handlePrincipalChange(e.target.value)}
                className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all text-gray-900 font-medium placeholder:text-gray-400 shadow-sm"
                placeholder="例如: 100000"
              />
            </div>
          </div>

          <div className="group/input">
            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
              年利率 (Annual Rate)
            </label>
            <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Percent className="h-5 w-5 text-emerald-500" />
              </div>
              <input
                type="number"
                value={annualRate}
                onChange={(e) => handleRateChange(e.target.value)}
                className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all text-gray-900 font-medium placeholder:text-gray-400 shadow-sm"
                placeholder="例如: 5"
              />
            </div>
          </div>

          <div className="group/input">
            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
              年期 (Years)
            </label>
            <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Clock className="h-5 w-5 text-emerald-500" />
              </div>
              <input
                type="number"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all text-gray-900 font-medium placeholder:text-gray-400 shadow-sm"
                placeholder="例如: 5"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="group/input">
            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
              每月利息 (Monthly Interest)
            </label>
            <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-emerald-500" />
              </div>
              <input
                type="number"
                value={monthlyInterest}
                onChange={(e) => handleMonthlyChange(e.target.value)}
                className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all text-gray-900 font-medium placeholder:text-gray-400 shadow-sm"
                placeholder="自動計算"
              />
            </div>
          </div>

          <div className="group/input">
            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
              每年總利息 (Annual Interest)
            </label>
            <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-emerald-500" />
              </div>
              <input
                type="number"
                value={annualInterest}
                onChange={(e) => handleAnnualChange(e.target.value)}
                className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all text-gray-900 font-medium placeholder:text-gray-400 shadow-sm"
                placeholder="自動計算"
              />
            </div>
          </div>

          <div className="group/input">
            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
              估算總收益 (Estimated Total Return)
            </label>
            <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-emerald-500" />
              </div>
              <input
                type="text"
                readOnly
                value={totalReturn}
                className="block w-full pl-11 pr-4 py-3.5 bg-emerald-50/50 border border-emerald-200 rounded-2xl text-emerald-700 font-bold placeholder:text-emerald-300 shadow-sm"
                placeholder="輸入本金、年利率及年期自動計算"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type SimulationResult = {
  year: number;
  month: number;
  actualDate: string;
  price: number;
  monthlyPrincipal: number;
  totalPrincipal: number;
  sharesBought: number;
  totalShares: number;
  totalValue: number;
};

function DCASimulator() {
  const [ticker, setTicker] = useState("QQQ");
  const [startYear, setStartYear] = useState(new Date().getFullYear() - 5);
  const [startMonth, setStartMonth] = useState(1);
  const [monthlyAmount, setMonthlyAmount] = useState(1000);
  const [durationYears, setDurationYears] = useState(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<SimulationResult[]>([]);

  const handleSimulate = async () => {
    if (!ticker) return;
    setLoading(true);
    setError("");
    setResults([]);

    try {
      let symbol = ticker.toUpperCase().trim();
      // Check if it's a HK stock (3-5 digits)
      if (/^\d{3,5}$/.test(symbol)) {
        symbol = symbol.padStart(4, '0') + ".HK";
      }

      const url = `https://query2.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=20y`;
      
      let data = null;

      const proxies = [
        (u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
        (u: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}`,
        (u: string) => `https://corsproxy.io/?${encodeURIComponent(u)}`,
        (u: string) => `https://thingproxy.freeboard.io/fetch/${encodeURIComponent(u)}`
      ];

      for (const proxy of proxies) {
        try {
          const res = await fetch(proxy(url));
          if (res.ok) {
            const text = await res.text();
            
            // Simple check to ensure it looks like JSON before parsing
            if (text.trim().startsWith('{') || text.trim().startsWith('[')) {
              try {
                const parsed = JSON.parse(text);
                if (parsed?.chart?.result) {
                  data = parsed;
                  break; // Success, exit the loop
                }
              } catch (e) {
                console.warn("Failed to parse JSON from proxy response");
              }
            } else {
               console.warn("Proxy returned non-JSON response");
            }
          }
        } catch (e) {
          console.warn("Proxy fetch failed, trying next...");
        }
        // Small delay between retries
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Fallback to allorigins /get if raw proxies failed
      if (!data?.chart?.result) {
        try {
          const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
          if (res.ok) {
            const json = await res.json();
            if (json.contents) {
              try {
                // Check if contents is a string that needs parsing or already an object
                const contentData = typeof json.contents === 'string' ? JSON.parse(json.contents) : json.contents;
                if (contentData?.chart?.result) {
                  data = contentData;
                }
              } catch (e) {
                console.warn("Failed to parse allorigins contents");
              }
            }
          }
        } catch (e) {
          console.warn("allorigins /get fetch failed");
        }
      }

      const result = data?.chart?.result?.[0];
      if (!result || !result.timestamp || !result.indicators.quote[0].close) {
        throw new Error("無法獲取該股票數據，請檢查代號是否正確，或伺服器暫時無法連線。");
      }

      const timestamps = result.timestamp;
      const closes = result.indicators.quote[0].close;

      const dailyData = timestamps
        .map((ts: number, i: number) => ({
          date: new Date(ts * 1000),
          close: closes[i],
        }))
        .filter((d: any) => d.close !== null);

      let totalPrincipal = 0;
      let totalShares = 0;
      const simResults: SimulationResult[] = [];
      const now = new Date();

      for (let m = 0; m < durationYears * 12; m++) {
        const currentYear = startYear + Math.floor((startMonth - 1 + m) / 12);
        const currentMonth = ((startMonth - 1 + m) % 12) + 1;
        
        // Target date: end of the 1st day of the month
        const targetDate = new Date(currentYear, currentMonth - 1, 1, 23, 59, 59);
        
        if (targetDate > now) {
          break; // Stop if we reach the future
        }

        let price = null;
        let actualDate = null;

        // Find the closest trading day <= targetDate
        for (let i = dailyData.length - 1; i >= 0; i--) {
          if (dailyData[i].date <= targetDate) {
            price = dailyData[i].close;
            actualDate = dailyData[i].date;
            break;
          }
        }

        if (price === null) {
          continue; // No data available for this date
        }

        const sharesBought = monthlyAmount / price;
        totalShares += sharesBought;
        totalPrincipal += monthlyAmount;

        simResults.push({
          year: currentYear,
          month: currentMonth,
          actualDate: actualDate!.toISOString().split("T")[0],
          price,
          monthlyPrincipal: monthlyAmount,
          totalPrincipal,
          sharesBought,
          totalShares,
          totalValue: totalShares * price,
        });
      }

      if (simResults.length === 0) {
        throw new Error("所選時間範圍內沒有足夠的歷史數據。");
      }

      setResults(simResults);
    } catch (err: any) {
      setError(err.message || "發生未知錯誤");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-lg border border-white/20 mt-8 relative overflow-hidden group hover:shadow-xl transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <div className="flex items-center gap-4 mb-8 relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">定投回報趨勢評估</h2>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            以過往真實市場數據，模擬每月定投股票的回報效益 (支持港股，如 0700)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8 relative z-10">
        <div className="group/input">
          <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
            股票代號
          </label>
          <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-blue-500" />
            </div>
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-gray-900 font-medium placeholder:text-gray-400 uppercase shadow-sm"
              placeholder="例如: QQQ, 0700"
            />
          </div>
        </div>

        <div className="group/input">
          <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
            起初年份
          </label>
          <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
            <input
              type="number"
              value={startYear}
              onChange={(e) => setStartYear(Number(e.target.value))}
              className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-gray-900 font-medium shadow-sm"
            />
          </div>
        </div>

        <div className="group/input">
          <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
            起初月份
          </label>
          <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
            <select
              value={startMonth}
              onChange={(e) => setStartMonth(Number(e.target.value))}
              className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-gray-900 font-medium appearance-none shadow-sm"
            >
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}月
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        </div>

        <div className="group/input">
          <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
            每月定投金額
          </label>
          <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <DollarSign className="h-5 w-5 text-blue-500" />
            </div>
            <input
              type="number"
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(Number(e.target.value))}
              className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-gray-900 font-medium shadow-sm"
            />
          </div>
        </div>

        <div className="group/input">
          <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
            增值年期 (年)
          </label>
          <div className="relative transform transition-all duration-200 group-focus-within/input:-translate-y-1">
             <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Clock className="h-5 w-5 text-blue-500" />
              </div>
            <input
              type="number"
              value={durationYears}
              onChange={(e) => setDurationYears(Number(e.target.value))}
              className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-gray-900 font-medium shadow-sm"
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleSimulate}
        disabled={loading}
        className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {loading ? (
          <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            開始模擬 <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-sm flex items-center gap-3 shadow-sm"
        >
          <div className="w-2 h-2 rounded-full bg-rose-500" />
          {error}
        </motion.div>
      )}

      {results.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-50/80 p-5 rounded-2xl border border-gray-100 hover:bg-white hover:shadow-md transition-all shadow-sm">
              <p className="text-sm text-gray-500 mb-1 font-medium">總投入本金</p>
              <p className="text-2xl font-bold text-gray-900 tracking-tight">
                ${results[results.length - 1].totalPrincipal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div className="bg-blue-50/80 p-5 rounded-2xl border border-blue-100 hover:bg-blue-50 hover:shadow-md transition-all shadow-sm">
              <p className="text-sm text-blue-600 mb-1 font-medium">期末總資產</p>
              <p className="text-2xl font-bold text-blue-700 tracking-tight">
                ${results[results.length - 1].totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div className="bg-emerald-50/80 p-5 rounded-2xl border border-emerald-100 hover:bg-emerald-50 hover:shadow-md transition-all shadow-sm">
              <p className="text-sm text-emerald-600 mb-1 font-medium">總回報率</p>
              <p className="text-2xl font-bold text-emerald-700 tracking-tight">
                {(((results[results.length - 1].totalValue / results[results.length - 1].totalPrincipal) - 1) * 100).toFixed(2)}%
              </p>
            </div>
            <div className="bg-purple-50/80 p-5 rounded-2xl border border-purple-100 hover:bg-purple-50 hover:shadow-md transition-all shadow-sm">
              <p className="text-sm text-purple-600 mb-1 font-medium">總持股數</p>
              <p className="text-2xl font-bold text-purple-700 tracking-tight">
                {results[results.length - 1].totalShares.toFixed(4)} 股
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-sm bg-white/50 backdrop-blur-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50/80 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold">年月</th>
                    <th className="px-6 py-4 font-semibold">實際交易日</th>
                    <th className="px-6 py-4 font-semibold text-right">股價 (USD)</th>
                    <th className="px-6 py-4 font-semibold text-right">每月投入</th>
                    <th className="px-6 py-4 font-semibold text-right">累積本金</th>
                    <th className="px-6 py-4 font-semibold text-right">新增股數</th>
                    <th className="px-6 py-4 font-semibold text-right">累積股數</th>
                    <th className="px-6 py-4 font-semibold text-right">當時總資產</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {results.map((r, i) => (
                    <tr key={i} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {r.year}年{r.month}月
                      </td>
                      <td className="px-6 py-4 text-gray-500">{r.actualDate}</td>
                      <td className="px-6 py-4 text-right font-mono text-gray-600">${r.price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right font-mono text-gray-600">${r.monthlyPrincipal.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right font-mono text-gray-600">${r.totalPrincipal.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right font-mono text-gray-600">{r.sharesBought.toFixed(4)}</td>
                      <td className="px-6 py-4 text-right font-mono text-gray-600">{r.totalShares.toFixed(4)}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-blue-600 group-hover:text-blue-700">
                        ${r.totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function Resources() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto space-y-8 pb-24"
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl shadow-xl border border-blue-500/30 text-white mb-8 group">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-blue-300 opacity-20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>

        <div className="relative z-10 flex items-center gap-6 mb-2">
          <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner">
            <Library className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2 drop-shadow-sm">
              資源庫 (Resources)
            </h1>
            <p className="text-blue-100 text-lg font-medium">
              實用的財務計算工具與過往市場數據模擬
            </p>
          </div>
        </div>
      </div>

      <InterestCalculator />
      <DCASimulator />
    </motion.div>
  );
}
