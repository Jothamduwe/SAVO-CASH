export const computeLoanTotals = (principal: number, annualRate: number, months: number) => {
  const monthlyRate = annualRate / 12 / 100;
  const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  const total = emi * months;
  return { emiAmount: Number(emi.toFixed(2)), totalPayable: Number(total.toFixed(2)) };
};

export const calculatePenalty = (daysLate: number, baseAmount: number) => {
  const dailyPenalty = 0.0015;
  return Number((baseAmount * dailyPenalty * Math.max(daysLate, 0)).toFixed(2));
};
