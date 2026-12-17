import express from "express";
import cors from "cors";
import customerRoutes from "./modules/customers/costumer.routes.js";
import requestRoutes from "./modules/requests/request.routes.js";
import followUpRoutes from "./modules/follow-ups/follow-up.routes.js"



const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
  }),
);

app.use(express.json());

app.get("/", (req, res) => {
  const host = req.get("host");
  if (!host) {
    return res.status(400).send("Host header is required");
  }

  return res.type("text/plain").send(
    `AI Business Assistant API:\n${req.protocol}://${host}`,
  );
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "OK",
    application: "AI Business Assistant",
  });
});

app.use("/api/customers", customerRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/follow-ups", followUpRoutes);

export default app;
