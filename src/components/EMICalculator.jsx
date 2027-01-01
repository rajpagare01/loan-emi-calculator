import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import LoanInput from './LoanInput.jsx';
import LoanSummary from './LoanSummary.jsx';
import {
  DEFAULT_LOAN_VALUES,
  SLIDER_LIMITS,
  calculateEMI,
  convertMonthsToYears,
  parseNumericInput,
} from '../utils/emiCalculator.js';

/**
 * Container component managing loan inputs, tenure unit toggling,
 * reset behavior, and live EMI computation.
 */
function EMICalculator() {
  const [loanAmount, setLoanAmount] = useState(DEFAULT_LOAN_VALUES.loanAmount);
  const [annualRate, setAnnualRate] = useState(DEFAULT_LOAN_VALUES.annualRate);
  const [tenureValue, setTenureValue] = useState(DEFAULT_LOAN_VALUES.tenureValue);
  const [tenureUnit, setTenureUnit] = useState(DEFAULT_LOAN_VALUES.tenureUnit);
  const [tenureNotice, setTenureNotice] = useState('');

  const result = useMemo(
    () => calculateEMI({ loanAmount, annualRate, tenureValue, tenureUnit }),
    [loanAmount, annualRate, tenureValue, tenureUnit]
  );

  const isAtDefault =
    loanAmount === DEFAULT_LOAN_VALUES.loanAmount &&
    annualRate === DEFAULT_LOAN_VALUES.annualRate &&
    tenureValue === DEFAULT_LOAN_VALUES.tenureValue &&
    tenureUnit === DEFAULT_LOAN_VALUES.tenureUnit;

  const tenureSliderConfig =
    tenureUnit === 'years'
      ? {
          ...SLIDER_LIMITS.tenureYears,
          minLabel: '1 Yr',
          maxLabel: '30 Yrs',
        }
      : {
          ...SLIDER_LIMITS.tenureMonths,
          minLabel: '6 Mo',
          maxLabel: '360 Mo',
        };

  const tenureHint = useMemo(() => {
    if (!result.isValid) {
      return undefined;
    }

    if (tenureUnit === 'years') {
      const m = result.tenureMonths;
      return `= ${m} ${m === 1 ? 'month' : 'months'}`;
    }

    const years = convertMonthsToYears(result.tenureMonths);
    const prefix = result.tenureMonths % 3 === 0 ? '=' : '≈';
    return `${prefix} ${years} ${years === 1 ? 'year' : 'years'}`;
  }, [result.isValid, result.tenureMonths, tenureUnit]);

  const handleTenureChange = (nextValue) => {
    setTenureValue(nextValue);
    if (tenureNotice) {
      setTenureNotice('');
    }
  };

  const handleUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) {
      return;
    }

    setTenureNotice('');
    const parsedTenure = parseNumericInput(tenureValue);

    if (parsedTenure !== null && Number.isFinite(parsedTenure) && parsedTenure > 0) {
      if (nextUnit === 'months') {
        const rawMonths = parsedTenure * 12;
        const roundedMonths = Math.round(rawMonths);
        const converted =
          Math.abs(rawMonths - roundedMonths) < 1e-9
            ? roundedMonths
            : Number(rawMonths.toFixed(2));
        setTenureValue(String(converted));
      } else {
        // Months divisible by 3 convert cleanly to exact integers or quarter years.
        if (Number.isInteger(parsedTenure) && parsedTenure % 3 === 0) {
          setTenureValue(String(parsedTenure / 12));
        } else if (Number.isInteger(parsedTenure)) {
          const snappedYears = Math.max(0.5, Math.round((parsedTenure / 12) * 2) / 2);
          setTenureValue(String(snappedYears));
          setTenureNotice(
            `Rounded from ${parsedTenure} ${parsedTenure === 1 ? 'month' : 'months'} to ${snappedYears} ${snappedYears === 1 ? 'year' : 'years'} to keep a whole number of months.`
          );
        } else {
          setTenureValue(String(convertMonthsToYears(parsedTenure)));
        }
      }
    }

    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setLoanAmount(DEFAULT_LOAN_VALUES.loanAmount);
    setAnnualRate(DEFAULT_LOAN_VALUES.annualRate);
    setTenureValue(DEFAULT_LOAN_VALUES.tenureValue);
    setTenureUnit(DEFAULT_LOAN_VALUES.tenureUnit);
    setTenureNotice('');
  };

  const unitSelector = (
    <div className="unit-toggle" role="group" aria-label="Tenure unit">
      <button
        type="button"
        className={`unit-btn${tenureUnit === 'years' ? ' is-active' : ''}`}
        aria-pressed={tenureUnit === 'years'}
        onClick={() => handleUnitChange('years')}
      >
        Years
      </button>
      <button
        type="button"
        className={`unit-btn${tenureUnit === 'months' ? ' is-active' : ''}`}
        aria-pressed={tenureUnit === 'months'}
        onClick={() => handleUnitChange('months')}
      >
        Months
      </button>
    </div>
  );

  return (
    <div className="calculator-grid">
      <section className="card inputs-card" aria-labelledby="inputs-heading">
        <div className="card-header">
          <h2 id="inputs-heading" className="card-title">
            Loan Details
          </h2>
          <button
            type="button"
            className="reset-btn"
            onClick={handleReset}
            disabled={isAtDefault}
            aria-label="Reset calculator to default values"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <form
          className="inputs-form"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <LoanInput
            id="loan-amount"
            label="Loan Amount"
            value={loanAmount}
            onChange={setLoanAmount}
            min={SLIDER_LIMITS.loanAmount.min}
            max={SLIDER_LIMITS.loanAmount.max}
            step={SLIDER_LIMITS.loanAmount.step}
            prefix="₹"
            minLabel="₹10,000"
            maxLabel="₹1 Cr"
            placeholder="e.g. 500000"
            error={result.errors.loanAmount}
          />

          <LoanInput
            id="annual-rate"
            label="Annual Interest Rate"
            value={annualRate}
            onChange={setAnnualRate}
            min={SLIDER_LIMITS.annualRate.min}
            max={SLIDER_LIMITS.annualRate.max}
            step={SLIDER_LIMITS.annualRate.step}
            suffix="% p.a."
            minLabel="0%"
            maxLabel="30%"
            placeholder="e.g. 10"
            error={result.errors.annualRate}
          />

          <LoanInput
            id="loan-tenure"
            label="Loan Tenure"
            value={tenureValue}
            onChange={handleTenureChange}
            min={tenureSliderConfig.min}
            max={tenureSliderConfig.max}
            step={tenureSliderConfig.step}
            suffix={tenureUnit === 'years' ? 'Yrs' : 'Mo'}
            minLabel={tenureSliderConfig.minLabel}
            maxLabel={tenureSliderConfig.maxLabel}
            hint={tenureHint}
            notice={tenureNotice}
            headerAction={unitSelector}
            placeholder={tenureUnit === 'years' ? 'e.g. 5' : 'e.g. 60'}
            error={result.errors.tenureValue}
          />
        </form>
      </section>

      <LoanSummary result={result} />
    </div>
  );
}

export default EMICalculator;
