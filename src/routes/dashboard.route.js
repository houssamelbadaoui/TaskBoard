import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

// GET endpoint to get cards the logged in user is collaborating on
router.get("/collaborating-cards", async (req, res, next) => {
  try {
    // user id from the session
    const userId = req.session.userId;

    // find cards
    const collaborations = await prisma.cardCollaborator.findMany({
      where: {
        userId: userId,
      },
      select: {
        card: {
          select: {
            id: true,
            title: true,
            description: true,
            createdAt: true,

            column: {
              select: {
                name: true,
                project: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },

            owner: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        addedAt: "desc",
      },
    });

    const cards = collaborations.map((collaboration) => collaboration.card);
    return res.status(200).json(cards);
  } catch (error) {
    next(error);
  }
});

export default router;
