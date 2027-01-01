import React from 'react';

/**
 * Reusable numeric input paired with a synchronized range slider
 * and accessible inline validation feedback.
 */
function LoanInput({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step,
  prefix,
  suffix,
  error,
  hint,
  notice,
  headerAction,
  minLabel,
  maxLabel,
  placeholder,
}) {
  const numericValue = value === '' ? Number.NaN : Number(value);
  const clampedSliderValue = Number.isFinite(numericValue)
    ? Math.min(Math.max(numericValue, min), max)
    : min;
  const fillPercent =
    max > min ? ((clampedSliderValue - min) / (max - min)) * 100 : 0;

  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const noticeId = `${id}-notice`;
  const describedBy =
    [error ? errorId : null, notice && !error ? noticeId : null, hint ? hintId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="loan-input-group">
      <div className="loan-input-header">
        <label htmlFor={id} className="loan-input-label">
          {label}
        </label>
        {headerAction && <div className="loan-input-action">{headerAction}</div>}
      </div>

      <div
        className={`numeric-input-wrapper${error ? ' has-error' : ''}`}
      >
        {prefix && (
          <span className="input-affix input-prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step="any"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="numeric-input"
        />
        {suffix && (
          <span className="input-affix input-suffix" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>

      <div className="slider-container">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={clampedSliderValue}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`${label} slider`}
          className="range-slider"
          style={{ '--slider-fill': `${fillPercent}%` }}
        />
        <div className="slider-bounds">
          <span aria-hidden="true">{minLabel ?? min}</span>
          {hint && (
            <span id={hintId} className="input-hint">
              {hint}
            </span>
          )}
          <span aria-hidden="true">{maxLabel ?? max}</span>
        </div>
      </div>

      {error && (
        <p id={errorId} className="input-error" role="alert">
          {error}
        </p>
      )}
      {!error && notice && (
        <p id={noticeId} className="input-notice" role="status">
          {notice}
        </p>
      )}
    </div>
  );
}

export default LoanInput;
