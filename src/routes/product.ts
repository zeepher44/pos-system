import type { Request, Response } from "express";
import express from "express";
import HttpError from "../errors/HttpError.ts";
import { adminGuard, authmiddleware } from "../middlewares/authmiddleware.ts";
import prisma from "../prisma.ts";
import { createLog } from "../utils/logger.ts";

const router = express.Router();

//Get all products
router.get("/", authmiddleware, async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany();
    if (products.length === 0) {
      return res.status(404).json({ message: "No products found" });
    }
    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

//Get product by ID
// router.get("/:id", authmiddleware, async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const product = await prisma.product.findUnique({
//       where: { id: Number(id) },
//     });
//     if (!product) {
//       return res.status(404).json({ message: "Product not found" });
//     }
//     res.json({ product });
//   } catch (error) {
//     res.status(500).json({ message: "Server error" });
//   }
// });

//Create product Admin only
router.post(
  "/",
  authmiddleware,
  adminGuard,
  async (req: Request, res: Response) => {
    try {
      const { name, price, categoryId, sku, stock } = req.body;
      if (!name && !price && !categoryId && !sku && !stock) {
        throw new HttpError(400, "All fields are required");
      }
      if (isNaN(price) || isNaN(stock)) {
        throw new HttpError(400, "Price and stock must be numbers");
      }
      if (sku === (await prisma.product.findUnique({ where: { sku } }))) {
        throw new HttpError(400, "This product already exists");
      }
      const product = await prisma.product.create({
        data: {
          name,
          price: Number(price),
          categoryId: Number(categoryId),
          sku,
          stock: Number(stock),
        },
      });
      res
        .status(201)
        .json({ message: "Product created successfully", product });
    } catch (error) {
      res.status(500).json({ message: " failed to create product" });
    }
  }
);

//Update product detail Admin only
router.patch(
  "/:id",
  authmiddleware,
  adminGuard,
  async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const { name, price, categoryId, sku,stock } = req.body;
    const userId = req.user?.userId;
      if (!name || !price || !categoryId || !sku || !stock) {
        throw new HttpError(400, "All fields are required");
      }
      if (isNaN(price) && isNaN(stock)) {
        throw new HttpError(400, "Price and stock must be numbers");
      }
      const product = await prisma.product.update({
        where: { id: Number(id) },
        data: {
          name,
          price: Number(price),
          categoryId: Number(categoryId),
          sku,
          stock
        },
      });
      await createLog(
         userId,
        "UPDATE_Product",
        "Product",
        Number(id),
        `The product ${name} is updated by ${userId}`
      );
      res.json({ message: "Product updated successfully", product });
    } catch (error) {
      res.status(500).json({ message: "failed to update product" });
    }
  }
);

//auditLog model for all admin actions on products
router.delete(
  "/:id",
  authmiddleware,
  adminGuard,
  async (req: any, res: Response) => {
    const productId = Number(req.params.id);
    const userId = req.user?.userId;

    try {
      const updatProduct = await prisma.product.delete({
        where: { id: productId },
      });
      await createLog(
         userId,
        "DELETE_Product",
        "Product",
        Number(productId),
        `The productId ${productId} is delete by ${userId}`
      );


      
      res
        .status(200)
        .json({ message: "Delete successfully"});
    } catch (error) {
      throw new HttpError(400, "failed to update stock");
    }
  }
);

export default router;
