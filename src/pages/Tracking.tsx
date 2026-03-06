import React, { useState, useMemo } from "react";
import { useAppContext, AIPlan, ActualRecord, calculateProjections } from "../store";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar as CalendarIcon,
  Target,
  TrendingUp,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Save,
  Sparkles,
} from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfYear,
  endOfYear,
  eachMonthOfInterval,
  isSameMonth,
} from "date-fns";
import { zhHK } from "date-fns/locale";

export default function Tracking() {
  const { state, addOrUpdateActual } = useAppContext();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState<Date | null>(null);
  const [actualTotal, setActualTotal] = useState<number>(0);
  const [actualAllocations, setActualAllocations] = useState<
    { category: string; amount: number }[]
  >([]);

  const plan = state.aiPlan;
  
  const dynamicProjections = useMemo(() => {
    if (!plan) return [];
    return calculateProjections(plan, state.records);
  }, [plan, state.records]);

  const months = useMemo(() => {
    const start = startOfYear(currentDate);
    const end = endOfYear(currentDate);
    return eachMonthOfInterval({ start, end });
  }, [currentDate]);

  const getProjectionForMonth = (date: Date | null) => {
    if (!date) return null;
    if (!plan) return null;
    
    // Use plan.startYear and plan.startMonth if available, fallback to generatedAt
    let startYear = plan.startYear;
    let startMonth = plan.startMonth;
    
    if (!startYear || !startMonth) {
      const planStartStr = plan.generatedAt || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
      const parts = planStartStr.split("-").map(Number);
      startYear = parts[0];
      startMonth = parts[1];
    }
    
    const startDate = new Date(startYear, startMonth - 1, 1);

    const diffMonths =
      (date.getFullYear() - startDate.getFullYear()) * 12 +
      (date.getMonth() - startDate.getMonth());

    if (diffMonths < 0 || diffMonths >= (plan.years || 0) * 12) return null;

    return dynamicProjections[diffMonths];
  };

  const getAmountForDate = (allocation: any, date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    
    if (!allocation.periods) return 0;
    
    for (const period of allocation.periods) {
      const start = period.startYear * 12 + period.startMonth;
      const end = period.endYear * 12 + period.endMonth;
      const current = year * 12 + month;
      if (current >= start && current <= end) {
        return period.amount;
      }
    }
    return 0;
  };

  const handleMonthClick = (date: Date) => {
    setSelectedMonth(date);
    const actual = state.actuals.find((a) => a.id === format(date, "yyyy-MM"));
    const projection = getProjectionForMonth(date);

    if (actual) {
      setActualTotal(actual.actualTotal || 0);
      setActualAllocations(actual.actualAllocations || []);
    } else if (projection && plan) {
      setActualTotal(projection.expectedTotal || 0);
      setActualAllocations(
        (plan.allocations || []).map((a) => ({
          category: a.category,
          amount: getAmountForDate(a, date),
        })),
      );
    } else {
      setActualTotal(0);
      setActualAllocations([]);
    }
  };

  const handleSaveActual = () => {
    if (!selectedMonth) return;
    const id = format(selectedMonth, "yyyy-MM");
    addOrUpdateActual({
      id,
      actualTotal,
      actualAllocations,
    });
    setSelectedMonth(null);
  };

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <div className="bg-gray-100 p-6 rounded-full mb-6">
          <Target className="w-16 h-16 text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          尚未建立財富增值方案
        </h2>
        <p className="text-gray-500">
          請先前往「AI 財富增值方案」頁面生成您的專屬計劃。
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-8 pb-24"
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 to-teal-700 p-8 rounded-3xl shadow-xl border border-emerald-500/30 text-white mb-8 group">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-emerald-300 opacity-20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner">
              <CalendarIcon className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2 drop-shadow-sm">
                資產追蹤月曆
              </h1>
              <p className="text-emerald-100 text-lg font-medium">
                追蹤每月目標，確保財富穩步增長
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white/10 p-2 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner">
            <button
              onClick={() => setCurrentDate(subMonths(currentDate, 12))}
              className="p-2 hover:bg-white/20 rounded-xl transition-colors text-white"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <span className="text-xl font-bold text-white min-w-[100px] text-center drop-shadow-sm">
              {format(currentDate, "yyyy")} 年
            </span>
            <button
              onClick={() => setCurrentDate(addMonths(currentDate, 12))}
              className="p-2 hover:bg-white/20 rounded-xl transition-colors text-white"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-white/50">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {months.map((month) => {
            const projection = getProjectionForMonth(month);
            const actual = state.actuals.find(
              (a) => a.id === format(month, "yyyy-MM"),
            );
            const isCurrent = isSameMonth(month, new Date());

            let statusColor = "bg-white border-gray-100 hover:border-emerald-200 hover:shadow-md";
            let statusIcon = null;

            if (actual && projection) {
              if (actual.actualTotal >= projection.expectedTotal) {
                statusColor = "bg-emerald-50/50 border-emerald-200 hover:bg-emerald-50 hover:shadow-md";
                statusIcon = (
                  <div className="absolute top-3 right-3 bg-emerald-100 p-1 rounded-full">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  </div>
                );
              } else {
                statusColor = "bg-rose-50/50 border-rose-200 hover:bg-rose-50 hover:shadow-md";
                statusIcon = (
                  <div className="absolute top-3 right-3 bg-rose-100 p-1 rounded-full">
                    <XCircle className="w-4 h-4 text-rose-600" />
                  </div>
                );
              }
            } else if (projection) {
              statusColor =
                "bg-white border-gray-100 hover:border-emerald-300 hover:shadow-lg cursor-pointer group";
            }

            return (
              <motion.div
                key={month.toISOString()}
                whileHover={projection ? { scale: 1.02, y: -2 } : {}}
                onClick={() => projection && handleMonthClick(month)}
                className={`relative p-6 rounded-2xl border transition-all duration-300 ${statusColor} ${!projection ? "opacity-40 grayscale cursor-not-allowed bg-gray-50" : ""} ${isCurrent ? "ring-2 ring-emerald-500 ring-offset-2 shadow-emerald-100" : ""}`}
              >
                {statusIcon}
                <h3 className="text-xl font-extrabold text-gray-900 mb-2 font-mono">
                  {format(month, "M")}月
                </h3>

                {projection ? (
                  <div className="space-y-3 mt-4">
                    <div>
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">
                        目標資產
                      </p>
                      <p className="text-lg font-extrabold text-emerald-700 tracking-tight">
                        ${(projection.expectedTotal / 10000).toFixed(1)}萬
                      </p>
                    </div>
                    {actual && (
                      <div className="pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">
                          實際資產
                        </p>
                        <p
                          className={`text-lg font-extrabold tracking-tight ${actual.actualTotal >= projection.expectedTotal ? "text-emerald-600" : "text-rose-600"}`}
                        >
                          ${(actual.actualTotal / 10000).toFixed(1)}萬
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 mt-4 font-medium">無計劃數據</p>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Modal for Month Details */}
      <AnimatePresence>
        {selectedMonth && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar border border-gray-100"
            >
              <div className="sticky top-0 bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white flex justify-between items-center z-10 shadow-md">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Sparkles className="w-6 h-6" />
                  {selectedMonth ? format(selectedMonth, "yyyy年 M月") : ""} 資產更新
                </h2>
                <button
                  onClick={() => setSelectedMonth(null)}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors text-white"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 space-y-8">
                {/* Target vs Actual Total */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100 shadow-sm">
                    <p className="text-sm text-emerald-600 font-bold mb-2 flex items-center gap-2 uppercase tracking-wider">
                      <Target className="w-4 h-4" /> 理想目標總額
                    </p>
                    <p className="text-3xl font-extrabold text-emerald-800 tracking-tight">
                      $
                      {getProjectionForMonth(
                        selectedMonth,
                      )?.expectedTotal?.toLocaleString() || "0"}
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm group focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 transition-all">
                    <p className="text-sm text-gray-500 font-bold mb-2 flex items-center gap-2 uppercase tracking-wider">
                      <TrendingUp className="w-4 h-4" /> 實際總額
                    </p>
                    <div className="relative mt-2">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 font-bold text-xl">
                        $
                      </span>
                      <input
                        type="number"
                        value={actualTotal || ""}
                        onChange={(e) => setActualTotal(Number(e.target.value))}
                        className="pl-8 bg-transparent border-none text-gray-900 text-3xl font-extrabold block w-full p-0 focus:ring-0 placeholder-gray-300"
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                {/* Allocations */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-1 h-6 bg-emerald-500 rounded-full"></div>
                    資產分佈 (Asset Distribution)
                  </h3>
                  <div className="space-y-4">
                    {(plan.allocations || []).map((alloc, idx) => {
                      const actualAlloc = (actualAllocations || []).find(
                        (a) => a.category === alloc.category,
                      );
                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-6 bg-gray-50/50 p-5 rounded-2xl border border-gray-100 hover:bg-white hover:shadow-md transition-all group"
                        >
                          <div className="w-1/3">
                            <p className="font-bold text-gray-900 text-lg mb-1">
                              {alloc.category}
                            </p>
                            <p className="text-xs text-gray-500 font-medium bg-gray-100 inline-block px-2 py-1 rounded-md">
                              建議: ${getAmountForDate(alloc, selectedMonth!).toLocaleString() || "0"}
                            </p>
                          </div>
                          <div className="w-2/3 relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400 font-bold">
                              $
                            </span>
                            <input
                              type="number"
                              value={actualAlloc?.amount || ""}
                              onChange={(e) => {
                                const newAllocs = [...(actualAllocations || [])];
                                const existingIdx = newAllocs.findIndex(
                                  (a) => a.category === alloc.category,
                                );
                                if (existingIdx >= 0) {
                                  newAllocs[existingIdx].amount = Number(
                                    e.target.value,
                                  );
                                } else {
                                  newAllocs.push({
                                    category: alloc.category,
                                    amount: Number(e.target.value),
                                  });
                                }
                                setActualAllocations(newAllocs);
                              }}
                              className="pl-8 bg-white border border-gray-200 text-gray-900 text-lg font-bold rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 block w-full p-3 transition-all group-hover:border-emerald-200"
                              placeholder="實際投入金額"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* AI Advice based on difference */}
                {actualTotal > 0 && selectedMonth && getProjectionForMonth(selectedMonth) && (
                  <div
                    className={`p-6 rounded-2xl border ${actualTotal >= (getProjectionForMonth(selectedMonth)?.expectedTotal || 0) ? "bg-emerald-50/50 border-emerald-200 text-emerald-800" : "bg-amber-50/50 border-amber-200 text-amber-800"}`}
                  >
                    <h4 className="font-bold mb-3 flex items-center gap-2 text-lg">
                      <Sparkles className="w-5 h-5" /> 系統分析與調整建議
                    </h4>
                    <p className="text-base leading-relaxed font-medium opacity-90">
                      {actualTotal >=
                      (getProjectionForMonth(selectedMonth)?.expectedTotal || 0)
                        ? "太棒了！您的實際資產已達到或超越預期目標。請繼續保持目前的投資策略，財富自由指日可待。"
                        : (() => {
                            const projection =
                              getProjectionForMonth(selectedMonth)!;
                            const expectedTotal = projection.expectedTotal || 0;
                            const shortfall =
                              expectedTotal - actualTotal;
                            const remainingMonths =
                              (plan.years || 0) * 12 - (projection.monthIndex || 0);
                            if (remainingMonths > 0) {
                              const extraPerMonth = Math.ceil(
                                shortfall / remainingMonths,
                              );
                              return `目前的實際資產比預期落後 $${shortfall.toLocaleString()}。為了在剩餘的 ${remainingMonths} 個月內達到最終目標，系統建議您在未來的每個月額外增加 $${extraPerMonth.toLocaleString()} 的儲蓄或投資投入。`;
                            }
                            return `目前的實際資產比預期落後 $${shortfall.toLocaleString()}。這是計劃的最後一個月，請檢視整體投資組合的表現。`;
                          })()}
                    </p>
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 bg-white p-6 border-t border-gray-100 flex gap-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <button
                  onClick={() => setSelectedMonth(null)}
                  className="flex-1 py-4 px-6 bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold rounded-2xl transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveActual}
                  className="flex-1 py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:-translate-y-0.5"
                >
                  <Save className="w-5 h-5" /> 更新記錄
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
