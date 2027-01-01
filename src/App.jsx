import React from 'react';
import { Calculator } from 'lucide-react';
import EMICalculator from './components/EMICalculator.jsx';

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-icon" aria-hidden="true">
            <Calculator size={20} strokeWidth={2} />
          </div>
          <div>
            <h1 className="app-title">Loan EMI Calculator</h1>
            <p className="app-subtitle">
              Plan your monthly repayments with instant principal and interest insights
            </p>
          </div>
        </div>
        <span className="brand-badge">Credit Samadhaan</span>
      </header>

      <main className="app-main">
        <EMICalculator />
      </main>

      <footer className="app-footer">
        <p>
          Calculated using the standard reducing-balance EMI formula. Displayed amounts
          are rounded to two decimal places in Indian Rupees (₹).
        </p>
      </footer>
    </div>
  );
}

export default App;
