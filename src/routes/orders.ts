import express, { type NextFunction, type Response } from "express";
import HttpError from "../errors/HttpError.ts";
import { adminGuard, authmiddleware } from "../middlewares/authmiddleware.ts";
import prisma from "../prisma.ts";

const router = express.Router();

// Post /api/v1/orders
router.post(
  "/",
  authmiddleware,
  async (req: any, res: Response, next: NextFunction) => {
    const { items, discountRate , taxRate  } = req.body;
    //sure user is authenticated and has an ID
    if (!req.user || !req.user.userId) {
      return next(new HttpError(401, "User not authenticated or ID missing"));
    }
    const cashierId = req.user.userId;
    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new HttpError(400, "Order items are required");
    }
    try {
      // Prisma transaction to create order and order items
      const result = await prisma.$transaction(async (tx) => {
        let subtotal = 0;
        const orderItemsData = [];
        for (const item of items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
          });
          if (!product) {
            throw new HttpError(
              404,
              `Product with ID ${item.productId} not found`
            );
          }
          if (product.stock < item.quantity) {
            throw new HttpError(
              400,
              `Insufficient stock for product  ${product.name}. Available stock: ${product.stock}`
            );
          }

          //Calculate total amount
           subtotal += product.price * item.quantity;

          // Prepare order item data
          orderItemsData.push({
            productId: product.id,
            quantity: item.quantity,
            unitPrice: product.price,
          });

          // Deduct product stock
          await tx.product.update({
            where: { id: product.id },
            data: {
              stock: { decrement: item.quantity },
            },
          });

          //chackout loggic
          const discountAmount = subtotal * discountRate
          const amountAfterDiscount = subtotal - discountAmount;
          const taxAmount = amountAfterDiscount * taxRate;
          const finalTotal = amountAfterDiscount + taxAmount;

          await tx.auditLog.create({
            data: {
              userId: cashierId,
              action: "Sale_Decreasement",
              entity: "Product",
              entityId: product.id,
              details: `Sold ${item.quantity} of ${
                product.name
              }, stock decreased from ${product.stock + item.quantity} to ${
                product.stock
              }`,
            },
          });

          //Create order
        const finalOrder = await tx.order.create({
          data: {
            cashierId,
            subtotal,
            taxRate,
            taxAmount,
            discountRate,
            discountAmount,
            total: finalTotal,
            items: { create: orderItemsData },
          },
          include: {
            items: { include: { product: true } },
          },
        });
        return finalOrder;
        }
        
      });
      res.status(201).json({
        message: "Order created successfully",
        order: result,
      });
    } catch (error: any) {
      //Transaction will automatically rollback on error

      next(new HttpError(500, error.message || "Server error"));
    }
  }
);

//Refund order
router.post(
  "/:id/refund",
  authmiddleware,
  adminGuard,
async (req: any, res: Response, next: NextFunction) => {
   const orderId = Number(req.params.id);
   try{
    const result = await prisma.$transaction(async(ts) =>{
      //find order 
      const order  = await ts.order.findUnique({
        where: {id: orderId},
        include: {items: true}

      })
      if(!order) throw new HttpError(404, "Order not found")
      if(order.status === "REFUNDED") throw new HttpError(400, "Order already refunded")

        //Restock products
      for(const item of order.items){
          await ts.product.update({
            where: {id: item.productId},
            data:{
              stock: {increment: item.quantity}
            }
          })

          //log restock
          await ts.auditLog.create({
            data: {
              userId: req.user.userId,
              action: "Refund_Restock",
              entity: "Product",
              entityId: item.productId,
              details: `Restocked ${item.quantity} of product ID ${item.productId} from refunded order Id ${orderId}`,
            }
          })
          //Update order status to REFUNDED
          const refundedOrder  = await ts.order.update({
            where: {id: orderId},
            data: {status: "REFUNDED"}
          })
          return refundedOrder;
      }
      
    })
    res.status(200).json({
      message: "Order refunded successfully",
      order:    result
    })
   }catch(error){
    next(new HttpError(500, "Failed to process refund"  ))
   }
})
export default router;
