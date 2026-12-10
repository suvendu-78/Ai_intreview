// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import cookieParser from "cookie-parser";
// import { rateLimit, ipKeyGenerator } from "express-rate-limit";
// import Routers from "./Router/userRouter.js";
// dotenv.config();
// const App = express();
// App.set("trust proxy", 1);
// App.use(
//   cors({
//     origin: ["https://mockiintervieai.netlify.app", "http://localhost:5173"],
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   }),
// );
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   limit: 50,
//   standardHeaders: "draft-8",
//   legacyHeaders: false,
//   keyGenerator: (req: any) => ipKeyGenerator(req.ip, 56),
// });
// App.use(limiter);
// App.use(express.json({ limit: "50mb" }));
// App.use(express.urlencoded({ extended: true }));
// App.use(express.static("public"));
// App.use(cookieParser());
// App.get("/", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "AI Interview Backend is running!",
//   });
// });
// App.use("/api/v1/mock_interview", Routers);
// export default App;
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import Routers from "./Router/userRouter.js";
dotenv.config();
const App = express();
App.set("trust proxy", 1);
const allowedOrigins = [
    "https://mockiintervieai.netlify.app",
    "http://localhost:5173",
];
const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            console.log("Blocked CORS Origin:", origin);
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
};
App.use(cors(corsOptions));
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req) => ipKeyGenerator(req.ip, 56),
});
App.use(limiter);
App.use(express.json({ limit: "50mb" }));
App.use(express.urlencoded({ extended: true }));
App.use(express.static("public"));
App.use(cookieParser());
App.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AI Interview Backend is running!",
    });
});
App.use("/api/v1/mock_interview", Routers);
export default App;
//# sourceMappingURL=App.js.map