import cors from "cors";
import dotenv from "dotenv";
import type { NextFunction, Request, Response } from "express";
import express from "express";
import HttpError from "./errors/HttpError.ts";
import authRoutes from "./routes/auth.ts";
import category from "./routes/category.ts";
import orders from "./routes/orders.ts";
import product from "./routes/product.ts";
import daily_Reports from "./routes/report.ts";
import { configs } from "./utils/configs.ts";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[Global log] Request received at : ${req.method} ${req.path}`);
  next();
});

// app.use(arcjetMiddleware);

app.use("/api/v1/auth", authRoutes);
app.use("/api/category", category);
app.use("/api/product", product);
app.use("/api/orders", orders);
app.use("/api/report", daily_Reports);

app.use((req: Request, res: Response, next: NextFunction) => {
  next(
    new HttpError(404, `Cannot find ${req.method} ${req.url} on this server`)
  );
});

app.listen(configs.local_port || 5000, () => {
  console.log(`Server is running on port http://localhost:5000`);
});

export default app;
