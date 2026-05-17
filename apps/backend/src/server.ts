import cors from "cors";
import express from "express";
import http from "http";
import morgan from "morgan";
import { Server } from "socket.io";
import { env } from "./config/env";
import analyticsRoutes from "./routes/analytics.routes";
import authRoutes from "./routes/auth.routes";
import loanRoutes from "./routes/loan.routes";
import notificationRoutes from "./routes/notification.routes";
import repaymentRoutes from "./routes/repayment.routes";
import reportRoutes from "./routes/report.routes";

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: env.frontendOrigins } });

app.use(cors({ origin: env.frontendOrigins }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_req, res) =>
  res.json({
    name: "SAVO CASH API",
    ok: true,
    health: "/health",
    base: "/api",
  })
);
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/repayments", repaymentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/reports", reportRoutes);

io.on("connection", (socket) => {
  socket.emit("welcome", { message: "Connected to SAVO CASH realtime server" });
});

setInterval(() => {
  io.emit("dashboard:update", { at: new Date().toISOString() });
}, 15000);

server.listen(env.port, () => {
  console.log(`Backend running on http://localhost:${env.port}`);
});
