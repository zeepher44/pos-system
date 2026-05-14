import type { NextFunction, Response } from "express";
import HttpError from "../errors/HttpError.ts";
import { verifyToken } from "../utils/auth.ts";

export const authmiddleware = (req: any, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    throw new HttpError(401, "No token provided");
  }
  try {
    const decoded = verifyToken(token);
    req.user = decoded
    next();
  } catch (error) {
    throw new HttpError(401, "Invalid token");
  }
};

export const adminGuard = (req: any, res: Response, next: NextFunction) => {
  if (req.user.role !== "ADMIN") {
    throw new HttpError(403, "Access denied. Admins only.");
  }
  next();
};
