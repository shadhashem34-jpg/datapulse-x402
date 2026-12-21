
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

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const facilitator = new HTTPFacilitatorClient({
  url: "https://facilitator.daydreams.systems"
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
          payTo: PAY_TO
        }],
        description: "DataPulse affordable data API",
        mimeType: "application/json"
      }
    },
    resourceServer
  )
);

app.get("/api/data", (req, res) => {
  res.json({
    success: true,
    data: "DataPulse API is working"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`DataPulse running on port ${PORT}`);
});
