import express from "express";
import HttpError from "../errors/HttpError.ts";
import { adminGuard, authmiddleware } from "../middlewares/authmiddleware.ts";
import prisma from "../prisma.ts";

const router = express.Router();

//Get sales report - Admin only
router.get("/daily-sales", authmiddleware, adminGuard, async (req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  try {
    const sales = await prisma.order.aggregate({
      where: {
        createdAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      _sum: {
        total: true,
      },
      _count: {
        id: true,
      },
    });
    res.json({
      date: startOfDay.toDateString(),
      totalSales: sales._sum.total || 0,
      totalOrders: sales._count.id,
    });
  } catch (error) {
    throw new HttpError(500, "failed to generate report");
  }
});

router.get("/low-stock", authmiddleware, adminGuard, async (req, res) => {
  const lowStockProducts = await prisma.product.findMany({
    where: {
      stock: {
        lt: 10,
      },
    },
    select: {
      id: true,
      name: true,
      stock: true,
    },
  });
  res.json({
    lowStockProducts,
  });
});
router.get("/audit-logs", authmiddleware, adminGuard, async (req, res) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        user: {
          select: {
            id: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });
    if (logs.length === 0) {
      return res.status(404).json({ message: "No audit logs found" });
    }
    res.status(200).json({ message: "Audit Log Retrieved Successfully", logs });
  } catch (error) {
    throw new HttpError(500, "Failed to retrieve audit logs");
  }
});

export default router;
