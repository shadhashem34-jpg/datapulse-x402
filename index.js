
import express from "express";
import {
  paymentMiddleware,
  x402ResourceServer
} from "@x402/express";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { HTTPFacilitatorClient } from "@x402/core/server";

const app = express();
const PORT = process.env.PORT || 10000;

const PAY_TO = "0x499f6021c517357e0d850336c2b23c3aae3b8209";
const NETWORK = "eip155:8453";

process.on("unhandledRejection", (error) => {
  console.error("[UNHANDLED REJECTION]", error);
});

process.on("uncaughtException", (error) => {
  console.error("[UNCAUGHT EXCEPTION]", error);
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Log API requests and responses
app.use((req, res, next) => {
  if (req.path === "/api/data") {
    console.log("[API REQUEST]", {
      method: req.method,
      path: req.path,
      paymentHeaderPresent: Boolean(req.headers["payment-signature"])
    });

    const originalSend = res.send.bind(res);

    res.send = (body) => {
      console.log("[API RESPONSE]", {
        status: res.statusCode,
        body: typeof body === "string" ? body : "[non-string response]"
      });

      return originalSend(body);
    };
  }

  next();
});

const facilitator = new HTTPFacilitatorClient({
  url: "https://facilitator.daydreams.systems",
  timeoutMs: 30000
});

const resourceServer = new x402ResourceServer(facilitator)
  .register(NETWORK, new ExactEvmScheme());

app.use(
  paymentMiddleware(
    {
      "GET /api/data": {
        accepts: [{
          scheme: "exact",
          price: "$0.001",
          network: NETWORK,
          payTo: PAY_TO,
          maxTimeoutSeconds: 300
        }],
        description: "DataPulse affordable data API",
        mimeType: "application/json"
      }
    },
    resourceServer
  )
);

app.get("/api/data", (req, res) => {
  console.log("[API HANDLER] Paid request reached successfully");

  res.json({
    success: true,
    data: "Anthropica API is working"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Anthropica running on port ${PORT}`);
});
