import {computed} from 'vue';export function spans(summaries,startBalanceValues,endBalanceValues){const mainStore={};const incomeFloatData = computed(() => {
  const _v = mainStore.cacheVersion;
  const arr = Array.isArray(summaries.value) ? summaries.value : [];
  const startVals = startBalanceValues.value || [];
  const endVals = endBalanceValues.value || [];

  return arr.map((s, i) => {
    const inc = Math.abs(Number(s?.income) || 0);
    const exp = Math.abs(Number(s?.expense) || 0);
    if (!inc) return [0, 0];

    const start = Math.max(0, Number(startVals[i]) || 0);
    const end = Math.max(0, Number(endVals[i]) || 0);
    
    // Если нет расхода - income занимает всё визуальное пространство до end
    if (!exp) {
      return [start, end];
    }
    
    const visualSpace = end - start;
    
    // Если баланс не изменился (visualSpace ≈ 0) - математический подход
    if (Math.abs(visualSpace) < 1) {
      const to = start + inc;
      return [start, to];
    }
    
    // Если прибыль (end > start) - визуальное сжатие
    if (end > start) {
      const totalOps = inc + exp;
      const incomeRatio = inc / totalOps;
      const incomeVisualHeight = visualSpace * incomeRatio;
      
      const to = start + incomeVisualHeight;
      return [start, to];
    }
    
    // Если убыток (end < start) - математический подход
    const to = start + inc;
    return [start, to];
  });
});

// 🟥 Расход (floating): УМНАЯ ЛОГИКА
// - Если прибыль (end > start): рисуется от верха income до end
// - Если убыток (end < start): рисуется от end до peak (математический)
// - Если баланс не изменился (visualSpace≈0): от верха income до peak
const expenseFloatData = computed(() => {
  const _v = mainStore.cacheVersion;
  const arr = Array.isArray(summaries.value) ? summaries.value : [];
  const startVals = startBalanceValues.value || [];
  const endVals = endBalanceValues.value || [];

  return arr.map((s, i) => {
    const exp = Math.abs(Number(s?.expense) || 0);
    const inc = Math.abs(Number(s?.income) || 0);
    if (!exp) return [0, 0];

    const start = Math.max(0, Number(startVals[i]) || 0);
    const end = Math.max(0, Number(endVals[i]) || 0);
    const visualSpace = end - start;
    
    // Если баланс не изменился (visualSpace ≈ 0) - математический от верха income
    if (Math.abs(visualSpace) < 1) {
      const incomeTop = start + inc;
      const peak = incomeTop + exp;
      return [incomeTop, peak];
    }
    
    // Если прибыль (end > start) - рисуем от верха income до end
    if (end > start) {
      const totalOps = inc + exp;
      const incomeRatio = inc / totalOps;
      const incomeVisualHeight = visualSpace * incomeRatio;
      
      const incomeTop = start + incomeVisualHeight;
      // Expense от верха income до end
      if (end <= incomeTop) return [0, 0];
      return [incomeTop, end];
    }
    
    // Если убыток (end < start) - математический подход: от end до peak
    const peak = start + inc;
    if (end >= peak) return [0, 0];
    return [end, peak];
  });
});

;return [incomeFloatData,expenseFloatData]}