import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';

interface MortgageCalculatorProps {
  price: number | null | undefined;
}

function formatKsh(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'KSh 0';
  return `KSh ${Math.round(amount).toLocaleString('en-KE')}`;
}

export function MortgageCalculator({ price }: MortgageCalculatorProps) {
  const initialPrice = price && price > 0 ? price : 15000000;
  const [homePrice, setHomePrice] = useState<number>(initialPrice);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(13.5);
  const [termYears, setTermYears] = useState<number>(15);

  const calculation = useMemo(() => {
    const safePrice = Math.max(0, homePrice || 0);
    const safeDownPct = Math.min(90, Math.max(0, downPaymentPct || 0));
    const downPayment = (safePrice * safeDownPct) / 100;
    const loanAmount = Math.max(0, safePrice - downPayment);
    const months = Math.max(1, (termYears || 1) * 12);
    const monthlyRate = Math.max(0, interestRate || 0) / 100 / 12;

    let monthlyPayment = 0;
    if (loanAmount > 0) {
      if (monthlyRate === 0) {
        monthlyPayment = loanAmount / months;
      } else {
        const factor = Math.pow(1 + monthlyRate, months);
        monthlyPayment = (loanAmount * (monthlyRate * factor)) / (factor - 1);
      }
    }

    const totalPayable = monthlyPayment * months;
    const totalInterest = Math.max(0, totalPayable - loanAmount);

    return {
      downPayment,
      loanAmount,
      monthlyPayment,
      totalInterest,
      totalPayable,
      principalShare: totalPayable > 0 ? (loanAmount / totalPayable) * 100 : 100,
    };
  }, [homePrice, downPaymentPct, interestRate, termYears]);

  return (
    <div className="mt-10 rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500">
          <Calculator size={22} />
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold text-navy-950 dark:text-white">Mortgage Calculator</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Estimate your monthly repayments in Kenyan Shillings.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Inputs */}
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 flex items-center justify-between text-sm font-medium text-navy-800 dark:text-slate-200">
              <span>Property Price (KSh)</span>
              <span className="text-xs font-semibold text-gold-500">{formatKsh(homePrice)}</span>
            </label>
            <input
              type="number"
              min={0}
              step={100000}
              value={homePrice}
              onChange={(e) => setHomePrice(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm font-medium text-navy-800 dark:text-slate-200">
              <span>Down Payment</span>
              <span className="text-xs font-semibold text-gold-500">
                {downPaymentPct}% ({formatKsh(calculation.downPayment)})
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={80}
              step={1}
              value={downPaymentPct}
              onChange={(e) => setDownPaymentPct(Number(e.target.value))}
              className="w-full accent-gold-500 cursor-pointer"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400">
              <span>5%</span>
              <span>20%</span>
              <span>50%</span>
              <span>80%</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">
                Interest Rate (% p.a.)
              </label>
              <input
                type="number"
                min={0}
                max={40}
                step={0.25}
                value={interestRate}
                onChange={(e) => setInterestRate(Math.min(40, Math.max(0, Number(e.target.value))))}
                className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">
                Loan Term (Years)
              </label>
              <select
                value={termYears}
                onChange={(e) => setTermYears(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
              >
                {[5, 10, 15, 20, 25, 30].map((yr) => (
                  <option key={yr} value={yr}>{yr} years</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="flex flex-col justify-between rounded-2xl bg-slate-50 dark:bg-navy-900/60 border border-slate-200 dark:border-navy-700/50 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Estimated Monthly Payment
            </p>
            <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-gold-500">
              {formatKsh(calculation.monthlyPayment)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Principal & interest over {termYears} years
            </p>

            {/* Visual Principal vs Interest Bar */}
            <div className="mt-5">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-200 dark:bg-navy-700 flex">
                <div
                  className="h-full bg-gold-400 transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, calculation.principalShare))}%` }}
                />
                <div
                  className="h-full bg-navy-900 dark:bg-slate-400 transition-all duration-300"
                  style={{ width: `${Math.max(0, 100 - calculation.principalShare)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-gold-400" /> Principal
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-navy-900 dark:bg-slate-400" /> Interest
                </span>
              </div>
            </div>
          </div>

          <dl className="mt-6 space-y-2.5 border-t border-slate-200 dark:border-navy-700/60 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Loan Amount</dt>
              <dd className="font-semibold text-navy-950 dark:text-white">{formatKsh(calculation.loanAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Total Interest</dt>
              <dd className="font-semibold text-navy-950 dark:text-white">{formatKsh(calculation.totalInterest)}</dd>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-navy-700/60">
              <dt className="font-medium text-navy-800 dark:text-slate-200">Total Payable</dt>
              <dd className="font-bold text-navy-950 dark:text-white">{formatKsh(calculation.totalPayable)}</dd>
            </div>
          </dl>

          <p className="mt-4 text-[11px] text-slate-400 leading-relaxed">
            Figures are indicative estimates only and exclude bank fees, stamp duty, legal costs, and insurance.
          </p>
        </div>
      </div>
    </div>
  );
}
