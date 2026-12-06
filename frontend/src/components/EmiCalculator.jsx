import React, { useMemo, useState } from 'react';
import { formatCurrency } from '../api/axiosInstance';

const EmiCalculator = ({ propertyPrice = 5000000, transactionType = 'BUY' }) => {
  const basePrice = Number(propertyPrice) || 5000000;
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  const calc = useMemo(() => {
    const downPayment = (basePrice * downPaymentPct) / 100;
    const principal = Math.max(basePrice - downPayment, 0);
    const monthlyRate = interestRate / 12 / 100;
    const months = tenureYears * 12;

    let emi = 0;
    if (monthlyRate === 0) {
      emi = months > 0 ? principal / months : 0;
    } else if (months > 0) {
      const factor = Math.pow(1 + monthlyRate, months);
      emi = (principal * monthlyRate * factor) / (factor - 1);
    }

    const totalPayment = emi * months;
    const totalInterest = Math.max(totalPayment - principal, 0);
    const principalPct = totalPayment > 0 ? Math.round((principal / totalPayment) * 100) : 100;
    const stampDutyEst = basePrice * 0.07; // 7% TN stamp duty guideline
    const regFeeEst = basePrice * 0.04; // 4% registration guideline

    return {
      downPayment,
      principal,
      emi,
      totalInterest,
      totalPayment,
      principalPct,
      stampDutyEst,
      regFeeEst,
    };
  }, [basePrice, downPaymentPct, interestRate, tenureYears]);

  if (transactionType === 'RENT') {
    return (
      <div className="bg-white p-4 rounded-3 border shadow-sm mb-4">
        <h2 className="h5 fw-bold text-navy mb-2">
          <i className="bi bi-calculator-fill text-gold me-2" aria-hidden="true" />
          Monthly Rental Cost Breakdown
        </h2>
        <div className="row g-3 text-center mt-1">
          <div className="col-md-4">
            <div className="p-3 rounded bg-light">
              <div className="small text-muted">Monthly Rent</div>
              <div className="fw-bold fs-5 text-navy">{formatCurrency(basePrice, 'RENT')}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-3 rounded bg-light">
              <div className="small text-muted">Est. Security Deposit (6 mo)</div>
              <div className="fw-bold fs-5 text-navy">{formatCurrency(basePrice * 6, 'BUY')}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-3 rounded bg-light">
              <div className="small text-muted">Annual Lease Total</div>
              <div className="fw-bold fs-5 text-navy">{formatCurrency(basePrice * 12, 'BUY')}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-3 border shadow-sm mb-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h4 fw-bold text-navy mb-0">
          <i className="bi bi-calculator-fill text-gold me-2" aria-hidden="true" />
          Home Loan EMI &amp; Stamp Duty Calculator
        </h2>
        <span className="badge bg-navy text-gold px-3 py-2">
          Property Value: {formatCurrency(basePrice, 'BUY')}
        </span>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <label htmlFor="emi-down" className="form-label small d-flex justify-content-between">
            <span>Down Payment</span>
            <strong>{downPaymentPct}% ({formatCurrency(calc.downPayment, 'BUY')})</strong>
          </label>
          <input
            id="emi-down"
            type="range"
            min="10"
            max="80"
            step="5"
            className="form-range"
            value={downPaymentPct}
            onChange={(e) => setDownPaymentPct(Number(e.target.value))}
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="emi-rate" className="form-label small d-flex justify-content-between">
            <span>Interest Rate (p.a.)</span>
            <strong>{interestRate}%</strong>
          </label>
          <input
            id="emi-rate"
            type="range"
            min="6.5"
            max="13"
            step="0.25"
            className="form-range"
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="emi-tenure" className="form-label small d-flex justify-content-between">
            <span>Loan Tenure</span>
            <strong>{tenureYears} Years</strong>
          </label>
          <input
            id="emi-tenure"
            type="range"
            min="5"
            max="30"
            step="1"
            className="form-range"
            value={tenureYears}
            onChange={(e) => setTenureYears(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="row g-3 text-center mb-3">
        <div className="col-6 col-md-3">
          <div className="p-3 rounded bg-navy text-white h-100">
            <div className="small text-gold fw-semibold">Estimated Monthly EMI</div>
            <div className="fs-4 fw-bold">{formatCurrency(calc.emi, 'BUY')}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="p-3 rounded bg-light border h-100">
            <div className="small text-muted">Loan Principal</div>
            <div className="fw-bold text-navy fs-6">{formatCurrency(calc.principal, 'BUY')}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="p-3 rounded bg-light border h-100">
            <div className="small text-muted">Total Interest</div>
            <div className="fw-bold text-navy fs-6">{formatCurrency(calc.totalInterest, 'BUY')}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="p-3 rounded bg-light border h-100">
            <div className="small text-muted">Est. TN Stamp Duty (7%)</div>
            <div className="fw-bold text-navy fs-6">{formatCurrency(calc.stampDutyEst, 'BUY')}</div>
          </div>
        </div>
      </div>

      <div className="progress" style={{ height: '14px' }} role="img" aria-label={`Principal ${calc.principalPct}% vs Interest ${100 - calc.principalPct}%`}>
        <div
          className="progress-bar bg-navy"
          style={{ width: `${calc.principalPct}%` }}
        >
          Principal ({calc.principalPct}%)
        </div>
        <div
          className="progress-bar bg-warning text-dark"
          style={{ width: `${100 - calc.principalPct}%` }}
        >
          Interest ({100 - calc.principalPct}%)
        </div>
      </div>
    </div>
  );
};

export default EmiCalculator;
