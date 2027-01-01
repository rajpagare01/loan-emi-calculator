# Loan EMI Calculator

A clean, responsive **Loan EMI Calculator** built with React and Vite for the Credit Samadhaan fresher software developer hiring assignment. It computes monthly EMIs, total interest payable, total repayment amount, and principal-versus-interest distribution in real time.

## Features

- Real-time EMI calculation with Indian Rupee (`en-IN`) formatting
- Synchronized numeric input fields and interactive range sliders
- Tenure toggle supporting both **Years** and **Months** with live conversion
- Accessible SVG donut chart visualizing principal vs. interest share
- Zero-interest loan support (`EMI = Principal / N`)
- Inline validation handling empty fields, negative values, non-numeric inputs, and non-whole-month tenures (preventing `NaN` and `Infinity`)
- One-click **Reset** button to restore default values (`₹5,00,000`, `10%`, `5 years`)
- Responsive two-column desktop layout that stacks cleanly on tablet and mobile

## Technology Stack

- **React 19** (functional components and hooks)
- **Vite 6** (dev server and production bundler)
- **JavaScript (ES6+)**
- **CSS3** (custom properties, CSS Grid, Flexbox)
- **Lucide React** (icons)
- **Node.js built-in test runner** (`node:test` + `node:assert/strict`)

## Getting Started

### Prerequisites

- Node.js `v20.19+` or `v22+`
- npm `v10+`

### Installation and Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

## EMI Calculation Formula

The calculator uses the standard reducing-balance EMI formula:

```text
EMI = P × R × (1 + R)^N / ((1 + R)^N − 1)
```

Where:

- **P** = Principal loan amount (₹)
- **R** = Monthly interest rate (`Annual Interest Rate / 1200`)
- **N** = Loan tenure in months

Additional calculations:

- **Total Repayment** = `EMI × N`
- **Total Interest** = `Total Repayment − Principal`
- **Zero-Interest Case (`R = 0`)** = `Principal / N`

### Reference Example

- Loan Amount: `₹5,00,000`
- Annual Interest Rate: `10%`
- Tenure: `5 years` (`60 months`)
- Monthly EMI: `₹10,623.52`
- Total Interest Payable: `₹1,37,411.34`
- Total Repayment Amount: `₹6,37,411.34`

## Project Structure

```text
loan-emi-calculator/
├── src/
│   ├── components/
│   │   ├── EMICalculator.jsx   # Form state, unit conversion, reset, layout
│   │   ├── LoanInput.jsx       # Reusable numeric input + synchronized slider
│   │   ├── LoanSummary.jsx     # Monthly EMI highlight and repayment breakdown
│   │   └── LoanChart.jsx       # Accessible SVG donut chart
│   ├── utils/
│   │   ├── emiCalculator.js    # Pure calculation, validation, and formatting
│   │   └── emiCalculator.test.js
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── index.html
├── vite.config.js
├── .gitignore
├── package.json
└── README.md
```

## Running Tests

Unit tests cover the reference EMI calculation, months-to-years equivalence, zero-interest loans, empty/negative/invalid inputs, overflow protection, tenure conversions, and Indian currency formatting:

```bash
npm test
```

## Deployment

This is a static client-side Vite app with no backend requirements.

- **Vercel / Netlify**: Connect the GitHub repository, set the build command to `npm run build`, and set the publish/output directory to `dist`.
- **GitHub Pages**: Build with `npm run build` and deploy the `dist/` folder (setting `base` in `vite.config.js` if hosted under a repository subpath).
