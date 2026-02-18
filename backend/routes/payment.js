const express = require("express");
const router = express.Router();
const Stripe = require("stripe");
const { authenticate } = require("../middleware/auth");

// Initialize Stripe with your Secret Key
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Process Payment
router.post("/process", authenticate, async (req, res) => {
  try {
    const myPayment = await stripe.paymentIntents.create({
      amount: req.body.amount,
      currency: "inr",
      metadata: {
        company: "Eg Marketplace",
      },
    });

    res.status(200).json({
      success: true,
      client_secret: myPayment.client_secret,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Send Stripe API Key to Frontend
router.get("/stripeapikey", authenticate, async (req, res) => {
  res.status(200).json({ stripeApiKey: process.env.STRIPE_API_KEY });
});

module.exports = router;