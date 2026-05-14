import type { NextFunction, Request, Response } from "express";
import type {ArcjetNodeRequest} from "@arcjet/node";
import aj from "../utils/arcjet.ts";
const arcjetMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const decision = await aj.protect(req as ArcjetNodeRequest,{requested:1})
    if (!decision.isAllowed()) {
      if (decision.reason.isRateLimit()) {
        return res
          .status(429)
          .json({ error: "Rate limit exceeded. Please try again later." });
      }
      if (decision.reason.isBot()) {
        return res.status(403).json({ error: "Bot detected. Access Denied." });
      }
      return res.status(403).json({ error: "Access Denied." });
    }
    next();
  } catch (error) {
    console.log("Arcjet middleware error:", error);
    next(error);
  }
};

export default arcjetMiddleware;
