const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");
initializeApp(); // Initialize Firebase Admin SDK to access Firebase services like Authentication and Firestore. This is necessary for verifying authentication tokens and interacting with Firebase resources.
const db = getFirestore();
const MAX_LIFETIME_PAYMENT_ATTEMPTS = 10;
const MAX_MONTHLY_PAYMENT_ATTEMPTS = 100;
const MAX_REQUESTS_PER_MINUTE = 3;
const REQUEST_WINDOW_MS = 60 * 1000;

let paymentRequestTimes = [];

function allowPaymentRequest() {
  const now = Date.now();

  paymentRequestTimes = paymentRequestTimes.filter(
    (time) => now - time < REQUEST_WINDOW_MS,
  );

  if (paymentRequestTimes.length >= MAX_REQUESTS_PER_MINUTE) {
    return false;
  }

  paymentRequestTimes.push(now);
  return true;
}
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
// Limit sandbox payment attempts per registered user
async function reservePaymentAttempt(uid) {
  const month = new Date().toISOString().slice(0, 7);

  const userRef = db.collection("paymentLimits").doc(uid);
  const monthlyRef = db.collection("monthlyPaymentLimits").doc(month);

  return db.runTransaction(async (transaction) => {
    const userSnapshot = await transaction.get(userRef);
    const monthlySnapshot = await transaction.get(monthlyRef);

    const userAttempts = userSnapshot.exists ? userSnapshot.data().attempts : 0;

    const monthlyAttempts = monthlySnapshot.exists
      ? monthlySnapshot.data().attempts
      : 0;

    if (
      !Number.isSafeInteger(userAttempts) ||
      userAttempts < 0 ||
      !Number.isSafeInteger(monthlyAttempts) ||
      monthlyAttempts < 0
    ) {
      throw new Error("Invalid payment attempt counter.");
    }

    if (userAttempts >= MAX_LIFETIME_PAYMENT_ATTEMPTS) {
      return "USER_LIMIT_REACHED";
    }

    if (monthlyAttempts >= MAX_MONTHLY_PAYMENT_ATTEMPTS) {
      return "MONTHLY_LIMIT_REACHED";
    }

    transaction.set(userRef, {
      attempts: userAttempts + 1,
    });

    transaction.set(monthlyRef, {
      attempts: monthlyAttempts + 1,
    });

    return "ALLOWED";
  });
}
// Then if we would send a POST request using Thunder client as (http://127.0.0.1:5001/clone-b2e84/us-central1/api/payment/create?total=300), we would get result.]
app.post("/payment/create", async (req, res) => {
  const token = req.headers.authorization;

  if (!token?.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  let uid;

  try {
    const decodedToken = await getAuth().verifyIdToken(token.slice(7));
    uid = decodedToken.uid;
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
      // Enforce the per-instance request limit
      if (!allowPaymentRequest()) {
        return res.status(429).json({
          message: "Too many payment requests. Please try again shortly.",
        });
      }

      // Enforce lifetime and monthly payment limits
      const attemptStatus = await reservePaymentAttempt(uid);

      if (attemptStatus === "USER_LIMIT_REACHED") {
        return res.status(429).json({
          message:
            "You have reached your lifetime limit of 10 demo payment attempts.",
        });
      }

      if (attemptStatus === "MONTHLY_LIMIT_REACHED") {
        return res.status(429).json({
          message:
            "The monthly demo checkout allowance has been reached. Please try again next month.",
        });
      }

      if (attemptStatus !== "ALLOWED") {
        return res.status(503).json({
          message: "Demo checkout is temporarily unavailable.",
        });
      }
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
