import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEMI,
  convertMonthsToYears,
  convertTenureToMonths,
  formatCurrency,
  validateLoanInputs,
} from './emiCalculator.js';

describe('calculateEMI', () => {
  it('calculates the reference standard EMI accurately (₹5,00,000, 10%, 5 years)', () => {
    const result = calculateEMI({
      loanAmount: 500000,
      annualRate: 10,
      tenureValue: 5,
      tenureUnit: 'years',
    });

    assert.equal(result.isValid, true);
    assert.deepEqual(result.errors, {});
    assert.equal(result.tenureMonths, 60);
    assert.ok(Math.abs(result.monthlyEMI - 10623.52) < 0.01);
    assert.equal(result.principal, 500000);
    assert.ok(Math.abs(result.totalRepayment - result.monthlyEMI * 60) < 0.001);
    assert.ok(
      Math.abs(result.totalInterest - (result.totalRepayment - 500000)) < 0.001
    );
    assert.ok(
      Math.abs(result.principalPercentage + result.interestPercentage - 100) < 0.001
    );
  });

  it('produces identical results when tenure is given as 60 months or 5 years', () => {
    const inYears = calculateEMI({
      loanAmount: '500000',
      annualRate: '10',
      tenureValue: '5',
      tenureUnit: 'years',
    });
    const inMonths = calculateEMI({
      loanAmount: '500000',
      annualRate: '10',
      tenureValue: '60',
      tenureUnit: 'months',
    });

    assert.equal(inYears.isValid, true);
    assert.equal(inMonths.isValid, true);
    assert.equal(inYears.tenureMonths, 60);
    assert.equal(inMonths.tenureMonths, 60);
    assert.equal(inYears.monthlyEMI, inMonths.monthlyEMI);
    assert.equal(inYears.totalRepayment, inMonths.totalRepayment);
  });

  it('handles zero-interest loans using Principal / N', () => {
    const result = calculateEMI({
      loanAmount: 120000,
      annualRate: 0,
      tenureValue: 1,
      tenureUnit: 'years',
    });

    assert.equal(result.isValid, true);
    assert.equal(result.monthlyEMI, 10000);
    assert.equal(result.totalRepayment, 120000);
    assert.equal(result.totalInterest, 0);
    assert.equal(result.principalPercentage, 100);
    assert.equal(result.interestPercentage, 0);
  });

  it('accepts fractional years that convert to a whole number of months', () => {
    const result = calculateEMI({
      loanAmount: 300000,
      annualRate: 0,
      tenureValue: 1.5,
      tenureUnit: 'years',
    });

    assert.equal(result.isValid, true);
    assert.equal(result.tenureMonths, 18);
    assert.ok(Math.abs(result.monthlyEMI - 16666.67) < 0.01);
  });

  it('rejects empty inputs with field-specific messages', () => {
    const result = calculateEMI({
      loanAmount: '',
      annualRate: '   ',
      tenureValue: '',
      tenureUnit: 'years',
    });

    assert.equal(result.isValid, false);
    assert.equal(result.monthlyEMI, null);
    assert.match(result.errors.loanAmount, /enter a loan amount/i);
    assert.match(result.errors.annualRate, /enter an annual interest rate/i);
    assert.match(result.errors.tenureValue, /enter a loan tenure/i);
  });

  it('rejects negative and zero loan amounts or tenures, and negative rates', () => {
    const zeroResult = calculateEMI({
      loanAmount: 0,
      annualRate: -2,
      tenureValue: 0,
      tenureUnit: 'months',
    });

    assert.equal(zeroResult.isValid, false);
    assert.match(zeroResult.errors.loanAmount, /greater than/i);
    assert.match(zeroResult.errors.annualRate, /cannot be negative/i);
    assert.match(zeroResult.errors.tenureValue, /greater than zero/i);

    const negativeResult = calculateEMI({
      loanAmount: -500000,
      annualRate: -10,
      tenureValue: -5,
      tenureUnit: 'years',
    });

    assert.equal(negativeResult.isValid, false);
    assert.ok(negativeResult.errors.loanAmount);
    assert.ok(negativeResult.errors.annualRate);
    assert.ok(negativeResult.errors.tenureValue);
  });

  it('rejects non-numeric, NaN, and Infinity inputs without leaking NaN/Infinity', () => {
    const result = calculateEMI({
      loanAmount: 'abc',
      annualRate: Number.POSITIVE_INFINITY,
      tenureValue: Number.NaN,
      tenureUnit: 'years',
    });

    assert.equal(result.isValid, false);
    assert.equal(result.monthlyEMI, null);
    assert.equal(result.totalInterest, null);
    assert.equal(result.totalRepayment, null);
    assert.match(result.errors.loanAmount, /valid number/i);
    assert.match(result.errors.annualRate, /valid number/i);
    assert.match(result.errors.tenureValue, /valid number/i);
  });

  it('rejects tenures that do not represent a whole number of months', () => {
    const decimalMonths = validateLoanInputs({
      loanAmount: 500000,
      annualRate: 10,
      tenureValue: 12.5,
      tenureUnit: 'months',
    });
    assert.equal(decimalMonths.isValid, false);
    assert.match(decimalMonths.errors.tenureValue, /whole number/i);

    const nonWholeMonthsFromYears = validateLoanInputs({
      loanAmount: 500000,
      annualRate: 10,
      tenureValue: 1.3,
      tenureUnit: 'years',
    });
    assert.equal(nonWholeMonthsFromYears.isValid, false);
    assert.match(nonWholeMonthsFromYears.errors.tenureValue, /whole number of months/i);
  });

  it('prevents floating-point overflow for extreme rates or tenures', () => {
    const result = calculateEMI({
      loanAmount: 500000,
      annualRate: 100000,
      tenureValue: 100,
      tenureUnit: 'years',
    });

    assert.equal(result.isValid, false);
    assert.equal(result.monthlyEMI, null);
    assert.match(result.errors.annualRate, /too large/i);
  });

  it('handles missing or null input objects safely', () => {
    const result = calculateEMI();
    assert.equal(result.isValid, false);
    assert.ok(result.errors.loanAmount);
    assert.ok(result.errors.annualRate);
    assert.ok(result.errors.tenureValue);
  });
});

describe('tenure conversion utilities', () => {
  it('converts years to months accurately', () => {
    assert.equal(convertTenureToMonths(5, 'years'), 60);
    assert.equal(convertTenureToMonths(1.5, 'years'), 18);
    assert.equal(convertTenureToMonths('2.25', 'years'), 27);
  });

  it('keeps months unchanged and rejects invalid units', () => {
    assert.equal(convertTenureToMonths(60, 'months'), 60);
    assert.ok(Number.isNaN(convertTenureToMonths(12, 'weeks')));
    assert.ok(Number.isNaN(convertTenureToMonths('', 'years')));
  });

  it('converts months to years cleanly', () => {
    assert.equal(convertMonthsToYears(60), 5);
    assert.equal(convertMonthsToYears(18), 1.5);
    assert.equal(convertMonthsToYears(15), 1.25);
    assert.equal(convertMonthsToYears(14), 1.17);
    assert.ok(Number.isNaN(convertMonthsToYears('invalid')));
  });
});

describe('formatCurrency', () => {
  it('formats numbers using the Indian numbering system', () => {
    assert.equal(formatCurrency(500000), '₹5,00,000.00');
    assert.equal(formatCurrency(10623.5223), '₹10,623.52');
    assert.equal(formatCurrency(10000000, { decimals: 0 }), '₹1,00,00,000');
    assert.equal(formatCurrency(Number.NaN), '—');
  });
});
