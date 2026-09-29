import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import flagRoutes from "./routes/flags.routes.js";
import projectRoutes from "./routes/projects.routes.js";
import environmentRoutes from "./routes/environments.routes.js";
import segmentRoutes from "./routes/segments.routes.js";
import sdkRoutes from "./routes/sdk.routes.js";
import drivioRoutes from "./routes/drivio.routes.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(morgan("dev"));
app.use("/api/auth", authRoutes);
app.use("/api/flags", flagRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/environments", environmentRoutes);
app.use("/api/segments", segmentRoutes);
app.use("/api/sdk", sdkRoutes);
app.use("/api/drivio", drivioRoutes);

export default app;