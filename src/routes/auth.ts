import type { Request, Response } from "express";
import express from "express";
import HttpError from "../errors/HttpError.ts";
import prisma from "../prisma.ts";
import {
  comparePassword,
  generateToken,
  hashPassword,
  verifyToken,
} from "../utils/auth.ts";

const router = express.Router();

// Register a new user
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      throw new HttpError(400, "All fields are required");
    }
    if (email === (await prisma.user.findUnique({ where: { email } }))) {
      throw new HttpError(400, "Email already exists");
    }
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    });
    const token = generateToken(user);
    const { password: _, ...userWithoutPassword } = user;
    res.setHeader("Authorization", `Bearer ${token}`);
    res.status(201).json({
      message: " User registered successfully",
      userId: user.id,
      token: token,
      user: userWithoutPassword,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }
  }
});

//Login route
router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      throw new HttpError(400, "Email and password are required");
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await comparePassword(password, user.password))) {
      throw new HttpError(401, "Invalid email or password");
    }

    const token = generateToken(user);
    const { password: _, ...userWithoutPassword } = user;
    res.setHeader("Authorization", `Bearer ${token}`);
    res.json({
      success: true,
      token: token,
      message: "Login successful",
      user: userWithoutPassword,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }
  }
});

router.get("/user", async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];
    if (!token) return new HttpError(401, "No token provided");

    //verify token
    const decoded: any = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        email: true,
        role: true,
        name:true
      },
    });
    if (!user) return new HttpError(404, "User not found");
    res.status(200).json({ success: true, user });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }
  }
});
export default router;
