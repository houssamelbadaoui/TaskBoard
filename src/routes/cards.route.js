import { Router } from "express";
import prisma from "../lib/prisma.js";

const router = Router();

router.get("/collaborating", async (req, res, next) => {
  try {
    // get user id from the session
    const userId = req.session.userId;

    // requireAuth will check that user is logged in in app.js

    const cards = await prisma.card.findMany({
      where: {
        collaborators: {
          some: {
            userId: userId,
          },
        },
      },
      select: {
        id: true,
        title: true,
        description: true,

        column: {
          select: {
            id: true,
            name: true,

            project: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // now we transform the result into a simpler response
    const formattedCards = cards.map((card) => ({
      id: card.id,
      title: card.title,
      description: card.description,
      projectId: card.column.project.id,
      projectName: card.column.project.name,
      columnId: card.column.id,
      columnName: card.column.name,
    }));

    return res.status(200).json({ cards: formattedCards });
  } catch (error) {
    next(error);
  }
});

export default router;
