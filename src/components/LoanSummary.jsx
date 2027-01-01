import React from 'react';
import { AlertCircle } from 'lucide-react';
import LoanChart from './LoanChart.jsx';
import { formatCurrency } from '../utils/emiCalculator.js';

/**
 * Displays the calculated Monthly EMI, principal/interest breakdown,
 * and donut chart visualization.
 */
function LoanSummary({ result }) {
  const {
    isValid,
    monthlyEMI,
    principal,
    totalInterest,
    totalRepayment,
    tenureMonths,
    annualRate,
    principalPercentage,
    interestPercentage,
  } = result;

  const emiSubtitle = !isValid
    ? 'Update the highlighted fields to see results'
    : annualRate === 0
      ? `Zero-interest loan · ${tenureMonths} ${tenureMonths === 1 ? 'month' : 'months'}`
      : `For ${tenureMonths} ${tenureMonths === 1 ? 'month' : 'months'} at ${annualRate}% p.a.`;

  return (
    <section
      className="card summary-card"
      aria-labelledby="summary-heading"
    >
      <div className="card-header">
        <h2 id="summary-heading" className="card-title">
          Repayment Summary
        </h2>
      </div>

      <div className={`emi-highlight${!isValid ? ' is-invalid' : ''}`}>
        <span className="emi-label">Monthly EMI</span>
        <p className="emi-amount">
          {isValid ? formatCurrency(monthlyEMI) : '—'}
        </p>
        <span className="emi-subtitle">{emiSubtitle}</span>
      </div>

      {!isValid && (
        <div className="summary-warning" role="status">
          <AlertCircle size={16} aria-hidden="true" className="warning-icon" />
          <span>Please fix the highlighted input values to calculate your EMI.</span>
        </div>
      )}

      <LoanChart
        principalPercentage={principalPercentage}
        interestPercentage={interestPercentage}
        isValid={isValid}
      />

      <dl className="summary-breakdown">
        <div className="breakdown-row">
          <dt className="breakdown-label">
            <span className="legend-swatch swatch-principal" aria-hidden="true" />
            Principal Amount
          </dt>
          <dd className="breakdown-value">
            {isValid ? formatCurrency(principal) : '—'}
          </dd>
        </div>

        <div className="breakdown-row">
          <dt className="breakdown-label">
            <span className="legend-swatch swatch-interest" aria-hidden="true" />
            Total Interest Payable
          </dt>
          <dd className="breakdown-value">
            {isValid ? formatCurrency(totalInterest) : '—'}
          </dd>
        </div>

        <div className="breakdown-row breakdown-total">
          <dt className="breakdown-label">Total Repayment Amount</dt>
          <dd className="breakdown-value">
            {isValid ? formatCurrency(totalRepayment) : '—'}
          </dd>
        </div>
      </dl>
    </section>
  );
}

export default LoanSummary;
