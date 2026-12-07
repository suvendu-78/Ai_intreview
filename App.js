import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
dotenv.config();
const App = express();
App.use(
  cors({
    origin: ["https://mockiintervieai.netlify.app", "http://localhost:5173"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 50, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  standardHeaders: "draft-8", // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
  ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
  // store: ... , // Redis, Memcached, etc. See below.
});
App.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Interview Backend is running!",
  });
});
App.use(limiter);
App.use(express.json({ limit: "50mb" }));
App.use(express.urlencoded({ extended: true }));
App.use(express.static("public"));
App.use(cookieParser());
import Routers from "./Router/userRouter.js";
App.use("/api/v1/mock_interview", Routers);
export default App;
//# sourceMappingURL=App.js.map
