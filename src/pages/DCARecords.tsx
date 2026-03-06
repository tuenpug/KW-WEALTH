import React, { useState, useMemo, useRef } from "react";
import { useAppContext, DCARecord, TradeRecord } from "../store";
import { motion, AnimatePresence } from "motion/react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Save,
  AlertCircle,
  ArrowRightLeft,
  Wallet,
  PieChart,
  History,
  Target,
  ChevronDown,
  FileText,
  Download,
  Upload,
  X,
} from "lucide-react";

export default function DCARecords() {
  const { state, addOrUpdateDCARecord, deleteDCARecord, addTradeRecord, deleteTradeRecord, importDCADataset, setInitialCashReserve } = useAppContext();
  
  // --- State for DCA Input ---
  const [ticker, setTicker] = useState("");
  const [monthlyAmount, setMonthlyAmount] = useState<number>(0);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  
  // --- State for Asset Overview ---
  // Default real-time price to the latest DCA record price if available
  const latestDCARecord = state.dcaRecords.length > 0 ? state.dcaRecords[state.dcaRecords.length - 1] : null;
  const [realTimePrice, setRealTimePrice] = useState<number>(latestDCARecord?.price || 0);

  // --- State for Trading Interface ---
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [tradePrice, setTradePrice] = useState<number>(0);
  const [tradeShares, setTradeShares] = useState<number>(0);
  const [tradeDate, setTradeDate] = useState(new Date().toISOString().split('T')[0]);

  // --- State for Report Modal ---
  const [showReport, setShowReport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Calculations ---

  // 1. DCA Stats (Purely from DCA records)
  const dcaStats = useMemo(() => {
    const totalInvested = state.dcaRecords.reduce((acc, r) => acc + r.amount, 0);
    const totalShares = state.dcaRecords.reduce((acc, r) => acc + r.shares, 0);
    const avgPrice = totalShares > 0 ? totalInvested / totalShares : 0;
    return { totalInvested, totalShares, avgPrice };
  }, [state.dcaRecords]);

  // 2. Trade Stats
  const tradeStats = useMemo(() => {
    let cashReserve = state.initialCashReserve;
    let tradeShares = 0;

    state.tradeRecords.forEach(trade => {
      if (trade.type === 'sell') {
        cashReserve += trade.totalAmount;
        tradeShares -= trade.shares;
      } else {
        cashReserve -= trade.totalAmount;
        tradeShares += trade.shares;
      }
    });

    return { cashReserve, tradeShares };
  }, [state.tradeRecords, state.initialCashReserve]);

  // 3. Total Asset Overview
  const totalSharesHeld = dcaStats.totalShares + tradeStats.tradeShares;
  const totalAssetValue = totalSharesHeld * realTimePrice;
  const totalAccountValue = totalAssetValue + tradeStats.cashReserve;
  
  // 4. AI Advice
  const exitPrice = dcaStats.avgPrice * 1.3;
  const entryPrice = dcaStats.avgPrice * 0.7;
  const suggestedVolume = totalSharesHeld * 0.3;

  // 5. Report Data Generation
  const reportData = useMemo(() => {
    // Combine DCA and Trade records into a single timeline
    const timeline: any[] = [];

    state.dcaRecords.forEach(r => {
      timeline.push({
        date: new Date(r.year, r.month - 1, 1), // Approximate date for sorting
        displayDate: `${r.year}年${r.month}月`,
        type: 'DCA',
        price: r.price,
        amount: r.amount,
        shares: r.shares,
        totalAmount: r.amount, // Cash outflow
      });
    });

    state.tradeRecords.forEach(r => {
      timeline.push({
        date: new Date(r.date),
        displayDate: r.date,
        type: r.type === 'buy' ? 'Buy' : 'Sell',
        price: r.price,
        amount: r.totalAmount,
        shares: r.shares,
        totalAmount: r.type === 'buy' ? r.totalAmount : -r.totalAmount, // Buy is outflow (positive here for accumulation logic?), Sell is inflow
      });
    });

    // Sort by date
    timeline.sort((a, b) => a.date.getTime() - b.date.getTime());

    // Calculate cumulative values
    let cumulativePrincipal = 0;
    let cumulativeShares = 0;
    
    return timeline.map(item => {
      if (item.type === 'DCA' || item.type === 'Buy') {
        cumulativePrincipal += item.amount;
        cumulativeShares += item.shares;
      } else if (item.type === 'Sell') {
        cumulativePrincipal -= item.amount; // Reducing principal/cost basis? Or just tracking net flow? 
        // For "Total Principal" in the context of DCA usually means net invested capital.
        // If we sell, we take money out.
        cumulativeShares -= item.shares;
      }

      const currentAssetValue = cumulativeShares * item.price;

      return {
        ...item,
        cumulativePrincipal,
        cumulativeShares,
        currentAssetValue,
      };
    });
  }, [state.dcaRecords, state.tradeRecords]);


  // --- Handlers ---

  const handleSaveDCARecord = () => {
    if (!ticker || monthlyAmount <= 0 || currentPrice <= 0) return;
    
    const shares = monthlyAmount / currentPrice;
    const id = `${ticker}-${selectedYear}-${selectedMonth}`;
    
    addOrUpdateDCARecord({
      id,
      ticker,
      year: selectedYear,
      month: selectedMonth,
      amount: monthlyAmount,
      price: currentPrice,
      shares,
    });
    
    // Update real-time price default if it's 0
    if (realTimePrice === 0) {
      setRealTimePrice(currentPrice);
    }
  };

  const handleTrade = () => {
    if (tradePrice <= 0 || tradeShares <= 0) return;
    
    const totalAmount = tradePrice * tradeShares;
    
    // Validation
    if (tradeType === 'buy') {
       if (tradeStats.cashReserve < totalAmount) {
         alert("現金儲備不足！(Insufficient Cash Reserve)");
         return;
       }
    } else {
      if (totalSharesHeld < tradeShares) {
        alert("持股不足！(Insufficient Shares)");
        return;
      }
    }

    addTradeRecord({
      id: Date.now().toString(),
      ticker: ticker || "Unknown", // Assuming single ticker context for now
      type: tradeType,
      date: tradeDate,
      price: tradePrice,
      shares: tradeShares,
      totalAmount,
    });
    
    // Reset form
    setTradeShares(0);
  };

  const handleExport = () => {
    const data = {
      dcaRecords: state.dcaRecords,
      tradeRecords: state.tradeRecords,
      initialCashReserve: state.initialCashReserve,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dca_records_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.dcaRecords && Array.isArray(json.dcaRecords) && json.tradeRecords && Array.isArray(json.tradeRecords)) {
          importDCADataset(json.dcaRecords, json.tradeRecords, json.initialCashReserve || 0);
          alert("匯入成功！");
        } else {
          alert("檔案格式錯誤 (Invalid File Format)");
        }
      } catch (err) {
        alert("無法解析檔案 (Failed to parse file)");
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = "";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-8 pb-24"
    >
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl shadow-xl border border-blue-500/30 text-white mb-8 group">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-blue-300 opacity-20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner">
              <History className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2 drop-shadow-sm">
                定投記錄 (DCA Records)
              </h1>
              <p className="text-blue-100 text-lg font-medium">
                管理定期投資，結合 AI 建議優化進出場策略
              </p>
            </div>
          </div>
          
          <div className="flex gap-3">
             <button 
               onClick={handleExport}
               className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl transition-all text-sm font-bold"
             >
               <Download className="w-4 h-4" /> 匯出
             </button>
             <button 
               onClick={handleImportClick}
               className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl transition-all text-sm font-bold"
             >
               <Upload className="w-4 h-4" /> 匯入
             </button>
             <input 
               type="file" 
               ref={fileInputRef} 
               onChange={handleImportFile} 
               className="hidden" 
               accept=".json"
             />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: DCA Input & List */}
        <div className="lg:col-span-1 space-y-8">
          {/* DCA Input Form */}
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-lg border border-white/50">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" /> 新增定投記錄
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">股票代號 (Ticker)</label>
                <input
                  type="text"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value.toUpperCase())}
                  placeholder="e.g. 0700.HK"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-bold text-gray-900"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">每月定投金額 ($)</label>
                <input
                  type="number"
                  value={monthlyAmount || ''}
                  onChange={(e) => setMonthlyAmount(Number(e.target.value))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-bold text-gray-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">年份</label>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                  >
                    {[...Array(10)].map((_, i) => {
                      const y = new Date().getFullYear() - 5 + i;
                      return <option key={y} value={y}>{y}年</option>;
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">月份</label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                  >
                    {[...Array(12)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1}月</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">當時股價 ($)</label>
                <input
                  type="number"
                  value={currentPrice || ''}
                  onChange={(e) => setCurrentPrice(Number(e.target.value))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-bold text-gray-900"
                />
              </div>

              {monthlyAmount > 0 && currentPrice > 0 && (
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <p className="text-sm text-blue-600 font-bold">可買股份數目:</p>
                  <p className="text-2xl font-extrabold text-blue-800">{(monthlyAmount / currentPrice).toFixed(2)} 股</p>
                </div>
              )}

              <button
                onClick={handleSaveDCARecord}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" /> 儲存記錄
              </button>
            </div>
          </div>

          {/* DCA Records List */}
          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-lg border border-white/50 max-h-[500px] overflow-y-auto custom-scrollbar">
            <h2 className="text-lg font-bold text-gray-900 mb-4 sticky top-0 bg-white/80 backdrop-blur-xl py-2 z-10 border-b border-gray-100">
              過往定投記錄
            </h2>
            <div className="space-y-3">
              {state.dcaRecords.length === 0 ? (
                <p className="text-gray-400 text-center py-8">暫無記錄</p>
              ) : (
                state.dcaRecords.map((record) => (
                  <div key={record.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 hover:shadow-md transition-all group relative">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{record.ticker}</span>
                        <h3 className="font-bold text-gray-900 mt-1">{record.year}年{record.month}月</h3>
                      </div>
                      <button 
                        onClick={() => deleteDCARecord(record.id)}
                        className="text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs">投入金額</p>
                        <p className="font-bold text-gray-900">${record.amount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">買入價</p>
                        <p className="font-bold text-gray-900">${record.price}</p>
                      </div>
                      <div className="col-span-2 pt-2 border-t border-gray-200 mt-1">
                        <p className="text-gray-500 text-xs">買入股份</p>
                        <p className="font-bold text-blue-600">{record.shares.toFixed(2)} 股</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Overview & Trading */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Asset Overview */}
          <div className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-white/50 relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/30 to-blue-50/30 pointer-events-none" />
             
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 relative z-10 gap-4">
               <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                 <Wallet className="w-6 h-6 text-emerald-600" /> 資產總覽 (Asset Overview)
               </h2>
               <div className="flex items-center gap-3">
                 <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-gray-200 shadow-sm">
                   <span className="text-sm font-bold text-gray-500">實時現價:</span>
                   <span className="text-emerald-600 font-bold">$</span>
                   <input 
                     type="number" 
                     value={realTimePrice || ''} 
                     onChange={(e) => setRealTimePrice(Number(e.target.value))}
                     className="w-24 font-bold text-gray-900 border-none bg-transparent focus:ring-0 p-0"
                   />
                 </div>
                 <button
                   onClick={() => setShowReport(true)}
                   className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 transition-all hover:-translate-y-0.5"
                 >
                   <FileText className="w-4 h-4" /> 生成報告
                 </button>
               </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
               <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                 <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">總持貨量</p>
                 <p className="text-2xl font-extrabold text-gray-900">{totalSharesHeld.toFixed(2)} <span className="text-sm font-normal text-gray-400">股</span></p>
               </div>
               <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                 <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">資產總值 (股票)</p>
                 <p className="text-2xl font-extrabold text-emerald-600">${totalAssetValue.toLocaleString()}</p>
               </div>
               <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                 <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">戶口總值 (含現金)</p>
                 <p className="text-2xl font-extrabold text-indigo-600">${totalAccountValue.toLocaleString()}</p>
               </div>
               <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-5 rounded-2xl border border-amber-100 shadow-sm">
                 <div className="flex justify-between items-center mb-1">
                   <p className="text-xs text-amber-600 font-bold uppercase tracking-wider">現金儲備</p>
                   <div className="flex items-center gap-1">
                      <span className="text-[10px] text-amber-500 font-bold">初始: $</span>
                      <input 
                        type="number" 
                        value={state.initialCashReserve || ''} 
                        onChange={(e) => setInitialCashReserve(Number(e.target.value))}
                        placeholder="0"
                        className="w-16 text-xs font-bold text-amber-700 bg-white/50 border border-amber-200 rounded px-1 py-0.5 focus:ring-1 focus:ring-amber-500"
                      />
                   </div>
                 </div>
                 <p className="text-2xl font-extrabold text-amber-700">${tradeStats.cashReserve.toLocaleString()}</p>
               </div>
             </div>
          </div>

          {/* AI Strategy Advice */}
          <div className="bg-gradient-to-br from-indigo-900 to-violet-900 p-8 rounded-3xl shadow-xl text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Target className="w-48 h-48" />
            </div>
            <h2 className="text-xl font-bold mb-6 relative z-10 flex items-center gap-2">
              <div className="bg-white/10 p-2 rounded-xl backdrop-blur-sm">
                <PieChart className="w-5 h-5" />
              </div>
              AI 操作增值建議
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-sm border border-white/10">
                <p className="text-indigo-200 text-sm font-bold mb-1">建議部份離場價 (130%)</p>
                <p className="text-3xl font-bold text-white">${exitPrice.toFixed(2)}</p>
                <p className="text-xs text-indigo-300 mt-2">當股價高於此價格時考慮賣出</p>
              </div>
              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-sm border border-white/10">
                <p className="text-indigo-200 text-sm font-bold mb-1">建議返場價 (70%)</p>
                <p className="text-3xl font-bold text-white">${entryPrice.toFixed(2)}</p>
                <p className="text-xs text-indigo-300 mt-2">當股價低於此價格時考慮買入</p>
              </div>
              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-sm border border-white/10">
                <p className="text-indigo-200 text-sm font-bold mb-1">建議進/離場股份數目</p>
                <p className="text-3xl font-bold text-white">{suggestedVolume.toFixed(2)} <span className="text-sm">股</span></p>
                <p className="text-xs text-indigo-300 mt-2">總持貨量的 30%</p>
              </div>
            </div>
          </div>

          {/* Trading Interface */}
          <div className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-lg border border-white/50">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <ArrowRightLeft className="w-6 h-6 text-gray-700" /> 低買高賣操作 (Trading)
            </h2>
            
            <div className="flex flex-col md:flex-row gap-8">
              {/* Trade Form */}
              <div className="flex-1 space-y-4">
                 <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                   <button
                     onClick={() => setTradeType('buy')}
                     className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${tradeType === 'buy' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                     買入 (Buy)
                   </button>
                   <button
                     onClick={() => setTradeType('sell')}
                     className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${tradeType === 'sell' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                     賣出 (Sell)
                   </button>
                 </div>

                 <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">交易價格 ($)</label>
                   <input
                     type="number"
                     value={tradePrice || ''}
                     onChange={(e) => setTradePrice(Number(e.target.value))}
                     className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                   />
                 </div>

                 <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">股份數目</label>
                   <input
                     type="number"
                     value={tradeShares || ''}
                     onChange={(e) => setTradeShares(Number(e.target.value))}
                     className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                   />
                 </div>

                 <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex justify-between items-center">
                   <span className="text-sm font-bold text-gray-500">總金額:</span>
                   <span className="text-xl font-extrabold text-gray-900">${(tradePrice * tradeShares).toLocaleString()}</span>
                 </div>

                 <button
                   onClick={handleTrade}
                   className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 ${tradeType === 'buy' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'}`}
                 >
                   確認{tradeType === 'buy' ? '買入' : '賣出'}
                 </button>
              </div>

              {/* Trade History */}
              <div className="flex-1 border-l border-gray-100 pl-0 md:pl-8 pt-8 md:pt-0">
                <h3 className="font-bold text-gray-700 mb-4">交易記錄</h3>
                <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
                  {state.tradeRecords.length === 0 ? (
                    <p className="text-gray-400 text-sm">暫無交易記錄</p>
                  ) : (
                    state.tradeRecords.map(trade => (
                      <div key={trade.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded ${trade.type === 'buy' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                              {trade.type === 'buy' ? '買入' : '賣出'}
                            </span>
                            <span className="text-xs text-gray-500">{trade.date}</span>
                          </div>
                          <p className="text-sm font-bold text-gray-900 mt-1">
                            ${trade.price} x {trade.shares}股
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">${trade.totalAmount.toLocaleString()}</p>
                          <button 
                            onClick={() => deleteTradeRecord(trade.id)}
                            className="text-xs text-red-400 hover:text-red-600 mt-1"
                          >
                            刪除
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {showReport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" /> 定投及交易報告 (DCA Report)
                </h2>
                <button
                  onClick={() => setShowReport(false)}
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
              
              <div className="flex-1 overflow-auto p-6 custom-scrollbar">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                    <tr>
                      <th className="px-6 py-4 font-semibold">日期</th>
                      <th className="px-6 py-4 font-semibold">類型</th>
                      <th className="px-6 py-4 font-semibold text-right">股價 (USD)</th>
                      <th className="px-6 py-4 font-semibold text-right">變動金額</th>
                      <th className="px-6 py-4 font-semibold text-right">累積本金 (Net)</th>
                      <th className="px-6 py-4 font-semibold text-right">變動股數</th>
                      <th className="px-6 py-4 font-semibold text-right">累積股數</th>
                      <th className="px-6 py-4 font-semibold text-right">當時資產總值</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reportData.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">{row.displayDate}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            row.type === 'DCA' ? 'bg-blue-100 text-blue-700' :
                            row.type === 'Buy' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-rose-100 text-rose-700'
                          }`}>
                            {row.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-gray-600">${row.price.toFixed(2)}</td>
                        <td className="px-6 py-4 text-right font-mono text-gray-600">
                          {row.type === 'Sell' ? '+' : '-'}${row.amount.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-gray-600">${row.cumulativePrincipal.toLocaleString()}</td>
                        <td className="px-6 py-4 text-right font-mono text-gray-600">
                          {row.type === 'Sell' ? '-' : '+'}{row.shares.toFixed(4)}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-gray-600">{row.cumulativeShares.toFixed(4)}</td>
                        <td className="px-6 py-4 text-right font-mono font-bold text-blue-600">
                          ${row.currentAssetValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end">
                <button
                  onClick={() => setShowReport(false)}
                  className="px-6 py-2 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all"
                >
                  關閉
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
