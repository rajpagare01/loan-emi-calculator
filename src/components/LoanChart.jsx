import React from 'react';
import { formatPercentage } from '../utils/emiCalculator.js';

const CHART_SIZE = 200;
const STROKE_WIDTH = 24;
const RADIUS = (CHART_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTER = CHART_SIZE / 2;

/**
 * Lightweight accessible SVG donut chart displaying principal vs. interest share.
 */
function LoanChart({ principalPercentage, interestPercentage, isValid }) {
  const safePrincipal = isValid
    ? Math.min(Math.max(principalPercentage, 0), 100)
    : 0;
  const safeInterest = isValid
    ? Math.min(Math.max(interestPercentage, 0), 100 - safePrincipal)
    : 0;

  const principalLength = (safePrincipal / 100) * CIRCUMFERENCE;
  const interestLength = (safeInterest / 100) * CIRCUMFERENCE;

  // Derive rounded display shares so legend percentages always sum to 100.0%.
  const displayPrincipalPct = isValid ? Number(safePrincipal.toFixed(1)) : 0;
  const displayInterestPct = isValid
    ? Number((100 - displayPrincipalPct).toFixed(1))
    : 0;

  const chartDescription = isValid
    ? `Principal ${formatPercentage(displayPrincipalPct)}, Total interest ${formatPercentage(displayInterestPct)}`
    : 'No chart data until valid loan details are entered';

  return (
    <div className="loan-chart">
      <div className="donut-wrapper">
        <svg
          width={CHART_SIZE}
          height={CHART_SIZE}
          viewBox={`0 0 ${CHART_SIZE} ${CHART_SIZE}`}
          role="img"
          aria-label={`Principal versus interest distribution: ${chartDescription}`}
          className="donut-svg"
        >
          <title>Principal vs. Interest Breakdown</title>
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={STROKE_WIDTH}
          />
          {isValid && principalLength > 0 && (
            <circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              stroke="#0f766e"
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={`${principalLength} ${CIRCUMFERENCE}`}
              strokeDashoffset={0}
              transform={`rotate(-90 ${CENTER} ${CENTER})`}
              className="donut-segment"
            />
          )}
          {isValid && interestLength > 0 && (
            <circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              stroke="#5eead4"
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={`${interestLength} ${CIRCUMFERENCE}`}
              strokeDashoffset={-principalLength}
              transform={`rotate(-90 ${CENTER} ${CENTER})`}
              className="donut-segment"
            />
          )}
        </svg>

        <div className="donut-center" aria-hidden="true">
          <span className="donut-center-value">
            {isValid ? formatPercentage(displayPrincipalPct) : '—'}
          </span>
          <span className="donut-center-label">
            {isValid ? 'Principal' : 'Awaiting input'}
          </span>
        </div>
      </div>

      <ul className="chart-legend" aria-label="Chart legend">
        <li className="legend-item">
          <span className="legend-swatch swatch-principal" aria-hidden="true" />
          <span className="legend-label">Principal</span>
          <span className="legend-value">
            {isValid ? formatPercentage(displayPrincipalPct) : '—'}
          </span>
        </li>
        <li className="legend-item">
          <span className="legend-swatch swatch-interest" aria-hidden="true" />
          <span className="legend-label">Total Interest</span>
          <span className="legend-value">
            {isValid ? formatPercentage(displayInterestPct) : '—'}
          </span>
        </li>
      </ul>
    </div>
  );
}

export default LoanChart;
