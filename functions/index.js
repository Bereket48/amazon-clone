const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

initializeApp(); // Initialize Firebase Admin SDK to access Firebase services like Authentication and Firestore. This is necessary for verifying authentication tokens and interacting with Firebase resources.
// Load environment variables
dotenv.config();

// Initialize Stripe with secret key
// Stripe is initialized inside the payment handler because Secret Manager values are available at function runtime.

// Create Express app
const app = express();
// Middleware
app.use(cors({ origin: true })); // Enable CORS for all origins. This allows the API to be accessed from any domain, which is useful for development and testing. In production, you might want to restrict this to specific domains for security reasons.
app.use(express.json()); // Parse incoming JSON requests. This middleware automatically parses the JSON body of incoming requests and makes it available under req.body, simplifying request handling in route handlers.

// Root route
app.get("/", (req, res) => {
  res.status(200).json({ message: "Success!" });
});

// Then if we would send a POST request using Thunder client as (http://127.0.0.1:5001/clone-b2e84/us-central1/api/payment/create?total=300), we would get result.]
app.post("/payment/create", async (req, res) => {
  const token = req.headers.authorization;

  if (!token?.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  try {
    await getAuth().verifyIdToken(token.slice(7));
  } catch {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }

  const total = Number(req.query.total);
  if (Number.isSafeInteger(total) && total >= 50 && total <= 100000) {
    try {
      const testKey = process.env.GULIT_STRIPE_TEST_KEY || "";

      if (!/^(sk|rk)_test_/.test(testKey)) {
        return res.status(503).json({
          message: "Stripe test mode is not configured.",
        });
      }

      const stripe = require("stripe")(testKey);

      const paymentIntent = await stripe.paymentIntents.create({
        amount: total,
        currency: "usd",
      });
      res.status(201).json({
        clientSecret: paymentIntent.client_secret,
      });
    } catch (error) {
      logger.error("Stripe test payment failed", {
        type: error.type,
        code: error.code,
      });
      res.status(500).json({ error: "Unable to create test payment." });
    }
  } else {
    res.status(400).json({
      message: "Invalid test payment amount.",
    });
  }
});

exports.api = onRequest(
  {
    invoker: "public",
    secrets: ["GULIT_STRIPE_TEST_KEY"],
    minInstances: 0,
    maxInstances: 2, // Limit the number of concurrent instances to 2 to control costs and resource usage. Since this is my portfolio project, I want to keep it simple and avoid unnecessary expenses. In a production environment, i might want to adjust this based on expected traffic and performance requirements.
  },
  app,
);
