/**
 * backend/routes/predictRoutes.js
 * 
 * Proxies the rent-prediction request to the Python FastAPI ML service.
 * If the ML service is down, returns a graceful fallback using rule-based logic
 * so the main app never breaks when the ML service is offline.
 */

const express = require('express');
const router = express.Router();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// City base rents for rule-based fallback (matches train_model.py exactly)
const CITY_BASE_RENT = {
  mumbai: 38000, delhi: 25000, bangalore: 28000, pune: 20000,
  hyderabad: 22000, chennai: 18000, kolkata: 14000, ahmedabad: 13000,
  noida: 18000, gurgaon: 32000, jaipur: 11000, surat: 10000,
  lucknow: 9000, kochi: 16000, chandigarh: 14000,
};

const BHK_MULT = {
  '1RK': 0.50, '1BHK': 0.65, '2BHK': 1.00,
  '3BHK': 1.55, '4BHK': 2.10, '4+BHK': 2.80,
};

const FURNISH_MULT = {
  UNFURNISHED: 0.82,
  SEMI_FURNISHED: 1.00,
  FULLY_FURNISHED: 1.28,
};

function ruleBased(city, bhkConfig, areaSqft, furnishing, floorNumber) {
  const base      = CITY_BASE_RENT[city.toLowerCase()] || 18000;
  const bhkMult   = BHK_MULT[bhkConfig]   || 1.00;
  const furnMult  = FURNISH_MULT[furnishing] || 1.00;
  const suggested = Math.round((base * bhkMult * furnMult * (areaSqft / 900) * (1 + floorNumber * 0.007)) / 500) * 500;
  return {
    min:       Math.round(suggested * 0.87 / 500) * 500,
    max:       Math.round(suggested * 1.13 / 500) * 500,
    suggested: Math.max(4000, suggested),
    confidence: 'Rule-based estimate (ML service offline)',
    city,
    bhkConfig,
  };
}

/**
 * POST /api/predict-rent
 * Body: { city, bhkConfig, areaSqft, furnishing, floorNumber }
 */
router.post('/', async (req, res) => {
  const { city, bhkConfig, areaSqft, furnishing, floorNumber = 0 } = req.body;

  // Basic validation
  if (!city || !bhkConfig || !areaSqft || !furnishing) {
    return res.status(400).json({ message: 'city, bhkConfig, areaSqft, and furnishing are required' });
  }

  try {
    // Try the ML service first
    const fetch = (await import('node-fetch')).default;
    const mlResponse = await fetch(`${ML_SERVICE_URL}/predict`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ city: city.toLowerCase(), bhkConfig, areaSqft: Number(areaSqft), furnishing, floorNumber: Number(floorNumber) }),
      signal:  AbortSignal.timeout(3000),  // 3-second timeout
    });

    if (!mlResponse.ok) {
      const errText = await mlResponse.text();
      // Fall back gracefully rather than propagating the ML error
      console.warn('[PredictRoute] ML service returned error, using fallback:', errText);
      return res.json(ruleBased(city, bhkConfig, Number(areaSqft), furnishing, Number(floorNumber)));
    }

    const prediction = await mlResponse.json();
    return res.json(prediction);

  } catch (err) {
    // ML service is down — serve rule-based fallback silently
    console.warn('[PredictRoute] ML service unreachable, using rule-based fallback:', err.message);
    return res.json(ruleBased(city, bhkConfig, Number(areaSqft), furnishing, Number(floorNumber)));
  }
});

// ── Fraud Detection Route ─────────────────────────────────────────────────────
router.post('/detect-fraud', async (req, res) => {
  const { city, bhkConfig, areaSqft, furnishing, floorNumber, monthlyRent } = req.body;

  if (!city || !bhkConfig || !areaSqft || !furnishing || !monthlyRent) {
    return res.status(400).json({ message: 'All fields required' });
  }

  try {
    const fetch = (await import('node-fetch')).default;
    const mlResponse = await fetch(`${ML_SERVICE_URL}/detect-fraud`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city: city.toLowerCase(),
        bhkConfig,
        areaSqft: Number(areaSqft),
        furnishing,
        floorNumber: Number(floorNumber) || 0,
        monthlyRent: Number(monthlyRent)
      }),
      signal: AbortSignal.timeout(3000),
    });

    if (!mlResponse.ok) {
      const err = await mlResponse.text();
      console.warn('[FraudRoute] ML error:', err);
      return res.json({
        riskLevel: 'UNKNOWN',
        badge: '❓ Could not analyze',
        color: 'gray',
        signals: [],
        predictedRent: 0,
        deviation: 0
      });
    }

    const result = await mlResponse.json();
    return res.json(result);

  } catch (err) {
    console.warn('[FraudRoute] ML service unreachable:', err.message);
    return res.json({
      riskLevel: 'UNKNOWN',
      badge: '❓ Could not analyze',
      color: 'gray',
      signals: [],
      predictedRent: 0,
      deviation: 0
    });
  }
});


module.exports = router;