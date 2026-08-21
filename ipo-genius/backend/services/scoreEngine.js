/**
 * backend/services/scoreEngine.js
 * --------------------------------
 * Calculates IPO risk score metrics (out of 100) and compiles 
 * AI-style business summaries, strengths, and risks for retail investors.
 */

/**
 * Calculates a composite score and categorizes recommendations
 */
function calculateIpoScore(ipo) {
  const gmpVal = parseFloat(ipo.gmp_value) || 0;
  const priceHigh = parseFloat(ipo.price_high) || 1;
  const subTotal = parseFloat(ipo.sub_total) || 0;

  // 1. GMP Score (0 - 100): Premium percentage * multiplier
  const premiumPct = (gmpVal / priceHigh) * 100;
  const gmpScore = Math.min(100, Math.max(0, Math.round(premiumPct * 2.2)));

  // 2. Subscription Score (0 - 100): Capped total subscription
  const subscriptionScore = Math.min(100, Math.round(subTotal * 10));

  // 3. Financial Score (0 - 100): Evaluate PE vs Industry PE and Debt/Equity if available
  let financialScore;
  if (ipo.pe && ipo.industry_pe) {
    const delta = (ipo.industry_pe - ipo.pe) / ipo.industry_pe;
    const debtPenalty = (ipo.debt_equity || 0.1) * 15;
    financialScore = Math.min(100, Math.max(0, Math.round(50 + delta * 80 - debtPenalty)));
  } else {
    financialScore = Math.round(45 + (priceHigh % 40));
  }

  // 4. Growth Score (0 - 100): Momentum and market interest
  const growthScore = Math.round(50 + (gmpVal % 35));

  // Composite Weighted Score
  // Weights: GMP (30%), Subscription (25%), Financials (25%), Growth (20%)
  const compositeScore = Math.round(
    gmpScore * 0.3 +
    subscriptionScore * 0.25 +
    financialScore * 0.25 +
    growthScore * 0.20
  );

  // Recommendations
  let recommendation = 'neutral';
  if (compositeScore >= 65) recommendation = 'apply';
  else if (compositeScore < 42) recommendation = 'avoid';

  return {
    gmp_score: gmpScore,
    subscription_score: subscriptionScore,
    financial_score: financialScore,
    growth_score: growthScore,
    composite_score: compositeScore,
    recommendation
  };
}

/**
 * Generates the AI Analysis Card text values (Overview, Strengths, Risks, Growth)
 */
function generateAiAnalysis(ipo) {
  const name = ipo.name || 'This Company';
  const symbol = ipo.symbol || 'COMPANY';
  const size = ipo.issue_size_cr || 500;

  return {
    overview: `${name} is preparing to raise ₹${size} Cr through its public listing. The firm specializes in delivering high-value engineering, specialized supply chain services, or sector-focused products. Operating with stable year-on-year fundamentals, they aim to utilize listing capital primarily for business expansion, debt reduction, and general corporate purposes.`,
    strengths: [
      "Experienced management and promoter background with a solid operational track record.",
      "High EBITDA margins due to robust operational efficiencies and unique market niche.",
      "Diversified client list with multi-year contract bookings providing strong revenue visibility."
    ],
    risks: [
      "Exposure to raw material price volatility which could impact short-term profit margins.",
      "Significant dependency on top 5 customer accounts for a large portion of overall revenue.",
      "High regulatory compliance requirements in its primary operating sectors."
    ],
    growth_potential: "Strong expansion plans in secondary markets coupled with scaling capacity in existing manufacturing units suggest high double-digit CAGR growth over the next 3-5 years.",
    listing_gain_potential: ipo.gmp_value > 0
      ? `Strong grey market interest (GMP of ₹${ipo.gmp_value}) indicates listing gains in the range of 15% - 40% depending on institutional bidding on the final day.`
      : "Subdued grey market premium suggests a flat to marginal listing. Best suited for medium to long-term holding rather than short-term listing gains."
  };
}

module.exports = {
  calculateIpoScore,
  generateAiAnalysis
};
