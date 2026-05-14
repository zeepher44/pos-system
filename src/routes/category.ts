import type { Request, Response } from "express";
import express from "express";
import { adminGuard, authmiddleware } from "../middlewares/authmiddleware.ts";
import prisma from "../prisma.ts";

const router = express.Router();

//Get all categories
router.get("/", authmiddleware, async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany();
    if (categories.length === 0) {
      return res.status(404).json({ message: "No categories found" });
    }
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

//Get category by ID
router.get("/:id", authmiddleware,  async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({
      where: { id: Number(id) },
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json({ category });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});



//create category
router.post("/", authmiddleware, adminGuard, async (req: Request, res: Response) => {
    try{
        const{ name} = req.body;
        if(!name){
            return res.status(400).json({ message: "Name is required" });
        }
        const category = await prisma.category.create({
            data: { name }
        });
        res.status(201).json({ message: "Category created successfully", category });   
    }
    catch(error){
        res.status(500).json({ message: "Server error" });
    }
})


export default router