import express from "express";
import http from "http";
import { DbConnection } from "./config/dbConnection.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js";
import groupRouter from "./routes/groupRoutes.js";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";
import { rateLimit } from 'express-rate-limit';
import { initSocket } from "./utils/socket.js";
import dotenv from "dotenv";
import helmet from "helmet";

dotenv.config();

const app = express();
const server = http.createServer(app);

// ------------------- Rate Limits -------------------
// Login / Signup protection
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, 
  message: "Too many login/signup attempts. Please try later.",
});

// Messages (high traffic)
const messageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests. Slow down please.",
});

// Groups
const groupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: "Too many requests. Try again later.",
});

// ------------------- Middleware -------------------
app.use(morgan("dev"));
app.use(cookieParser());
app.use(helmet()); 
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

// ------------------- Routes -------------------
app.use('/api/user', authLimiter, userRouter);
app.use('/api/message', messageLimiter, messageRouter);
app.use('/api/group', groupLimiter, groupRouter);

// ------------------- Socket -------------------
initSocket(server);

// ------------------- Database & Server -------------------
DbConnection()
  .then(() => {
    server.listen(process.env.PORT || 5000, () =>
      console.log("Server running on port", process.env.PORT || 5000)
    );
  })
  .catch(console.log);
