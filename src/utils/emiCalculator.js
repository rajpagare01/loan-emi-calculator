export const DEFAULT_LOAN_VALUES = Object.freeze({
  loanAmount: '500000',
  annualRate: '10',
  tenureValue: '5',
  tenureUnit: 'years',
});

export const SLIDER_LIMITS = Object.freeze({
  loanAmount: { min: 10000, max: 10000000, step: 10000 },
  annualRate: { min: 0, max: 30, step: 0.1 },
  tenureYears: { min: 1, max: 30, step: 1 },
  tenureMonths: { min: 6, max: 360, step: 1 },
});

const INTEGER_TOLERANCE = 1e-9;

/**
 * Parses a controlled input value into a finite number,
 * returning null for empty strings and NaN for invalid numbers.
 */
export function parseNumericInput(value) {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : Number.NaN;
  }

  return Number.NaN;
}

/**
 * Converts a loan tenure value to months based on unit ('months' or 'years').
 * Returns NaN for invalid units or non-finite values.
 */
export function convertTenureToMonths(tenureValue, tenureUnit = 'months') {
  const numericValue = parseNumericInput(tenureValue);
  if (numericValue === null || !Number.isFinite(numericValue)) {
    return Number.NaN;
  }

  if (tenureUnit === 'years') {
    return numericValue * 12;
  }

  if (tenureUnit === 'months') {
    return numericValue;
  }

  return Number.NaN;
}

/**
 * Converts months to years, rounding cleanly to 2 decimal places when needed.
 */
export function convertMonthsToYears(months) {
  const numericMonths = parseNumericInput(months);
  if (numericMonths === null || !Number.isFinite(numericMonths)) {
    return Number.NaN;
  }

  return Number((numericMonths / 12).toFixed(2));
}

function isWholeNumber(value) {
  return Number.isFinite(value) && Math.abs(value - Math.round(value)) < INTEGER_TOLERANCE;
}

/**
 * Validates all loan calculator inputs and returns structured field errors.
 */
export function validateLoanInputs({
  loanAmount,
  annualRate,
  tenureValue,
  tenureUnit = 'years',
}) {
  const errors = {};

  const parsedPrincipal = parseNumericInput(loanAmount);
  if (parsedPrincipal === null) {
    errors.loanAmount = 'Please enter a loan amount.';
  } else if (!Number.isFinite(parsedPrincipal)) {
    errors.loanAmount = 'Please enter a valid number for the loan amount.';
  } else if (parsedPrincipal <= 0) {
    errors.loanAmount = 'Loan amount must be greater than ₹0.';
  }

  const parsedRate = parseNumericInput(annualRate);
  if (parsedRate === null) {
    errors.annualRate = 'Please enter an annual interest rate.';
  } else if (!Number.isFinite(parsedRate)) {
    errors.annualRate = 'Please enter a valid number for the interest rate.';
  } else if (parsedRate < 0) {
    errors.annualRate = 'Interest rate cannot be negative.';
  }

  const parsedTenure = parseNumericInput(tenureValue);
  let tenureMonths = Number.NaN;

  if (tenureUnit !== 'months' && tenureUnit !== 'years') {
    errors.tenureValue = 'Please select a valid tenure unit (months or years).';
  } else if (parsedTenure === null) {
    errors.tenureValue = 'Please enter a loan tenure.';
  } else if (!Number.isFinite(parsedTenure)) {
    errors.tenureValue = 'Please enter a valid number for the loan tenure.';
  } else if (parsedTenure <= 0) {
    errors.tenureValue = 'Loan tenure must be greater than zero.';
  } else {
    const rawMonths = convertTenureToMonths(parsedTenure, tenureUnit);
    if (!Number.isFinite(rawMonths)) {
      errors.tenureValue = 'Loan tenure is too large to calculate.';
    } else if (!isWholeNumber(rawMonths)) {
      errors.tenureValue =
        tenureUnit === 'months'
          ? 'Loan tenure in months must be a whole number.'
          : 'Loan tenure must represent a whole number of months (e.g., 1, 1.5, or 5 years).';
    } else {
      tenureMonths = Math.round(rawMonths);
    }
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    parsed: isValid
      ? {
          principal: parsedPrincipal,
          annualRate: parsedRate,
          tenureMonths,
        }
      : null,
  };
}

function buildInvalidResult(errors) {
  return {
    isValid: false,
    errors,
    monthlyEMI: null,
    principal: null,
    totalInterest: null,
    totalRepayment: null,
    tenureMonths: null,
    annualRate: null,
    principalPercentage: 0,
    interestPercentage: 0,
  };
}

/**
 * Calculates Monthly EMI, Total Repayment, Total Interest, and chart shares.
 * Formula: EMI = P × R × (1 + R)^N / ((1 + R)^N − 1)
 * Where R = annualRate / 1200 and N = tenure in months.
 * For 0% interest rate: EMI = P / N.
 */
export function calculateEMI(inputs) {
  const validation = validateLoanInputs(inputs ?? {});
  if (!validation.isValid) {
    return buildInvalidResult(validation.errors);
  }

  const { principal, annualRate, tenureMonths } = validation.parsed;

  let monthlyEMI;
  if (annualRate === 0) {
    monthlyEMI = principal / tenureMonths;
  } else {
    const monthlyRate = annualRate / 1200;
    const growthFactor = Math.pow(1 + monthlyRate, tenureMonths);

    // Guard against floating-point overflow for extreme rates or tenures.
    if (!Number.isFinite(growthFactor) || growthFactor <= 1) {
      return buildInvalidResult({
        annualRate: 'Entered rate or tenure is too large to calculate accurately.',
      });
    }

    monthlyEMI = (principal * monthlyRate * growthFactor) / (growthFactor - 1);
  }

  const totalRepayment = monthlyEMI * tenureMonths;
  const totalInterest = totalRepayment - principal;

  if (
    !Number.isFinite(monthlyEMI) ||
    !Number.isFinite(totalRepayment) ||
    !Number.isFinite(totalInterest)
  ) {
    return buildInvalidResult({
      loanAmount: 'Entered values are too large to calculate accurately.',
    });
  }

  // Clamp tiny floating-point negatives (e.g., -1e-10 on 0% interest) to 0.
  const safeTotalInterest = Math.max(0, totalInterest);
  const principalPercentage =
    totalRepayment > 0 ? (principal / totalRepayment) * 100 : 0;
  const interestPercentage =
    totalRepayment > 0 ? (safeTotalInterest / totalRepayment) * 100 : 0;

  return {
    isValid: true,
    errors: {},
    monthlyEMI,
    principal,
    totalInterest: safeTotalInterest,
    totalRepayment,
    tenureMonths,
    annualRate,
    principalPercentage,
    interestPercentage,
  };
}

/**
 * Formats a number as Indian Rupees using the Indian numbering system (en-IN).
 */
export function formatCurrency(amount, { decimals = 2 } = {}) {
  if (!Number.isFinite(amount)) {
    return '—';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/**
 * Formats a percentage value safely for display.
 */
export function formatPercentage(value, decimals = 1) {
  if (!Number.isFinite(value)) {
    return '0.0%';
  }

  return `${value.toFixed(decimals)}%`;
}
