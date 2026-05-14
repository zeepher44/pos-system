import type { Request, Response, NextFunction } from 'express';
import HttpError from "../errors/HttpError.ts"

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // တကယ်လို့ error က ကျွန်တော်တို့ သတ်မှတ်ထားတဲ့ HttpError ဖြစ်နေရင်
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
    });
  }

  // တခြား မထင်မှတ်ထားတဲ့ error တွေအတွက် (ဥပမာ Database error)
  console.error(err);
  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};