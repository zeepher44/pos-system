import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { User } from "../../generated/prisma/client.ts";
import { configs } from "../utils/configs.ts"

export const hashPassword = async (password: string): Promise<string> =>
  bcrypt.hash(password, 10);

export const comparePassword = async (
  password: string,
  hashPassword: string
): Promise<boolean> => bcrypt.compare(password, hashPassword);

export const generateToken = (user: User) => {
  return jwt.sign(
    { userId: user.id, role: user.role, email: user.email },
    configs.jwt_secret,
    { expiresIn: "7d" }
  );
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, configs.jwt_secret);
}