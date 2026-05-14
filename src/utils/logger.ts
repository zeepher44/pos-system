import prisma from "../prisma.ts";

export const createLog = async (
  userId: number,
  action: string,
  entity: string,
  entityId: number,
  details?: string
) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details: details || null,
      },
    });
  } catch (error) {
    console.error("Failed to create audit log:", error);
    return;
  }
};
 