import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

// GET endpoint to get collaborators
router.get(
  "/projects/:projectId/cards/:cardId/collaborators",
  async (req, res, next) => {
    try {
      // ids from params
      const projectId = Number(req.params.projectId);
      const cardId = Number(req.params.cardId);

      // user id from the session
      const userId = req.session.userId;

      // check the uder own the project
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          ownerId: userId,
        },
      });

      if (!project) {
        return res.status(404).json({
          message: "Project not found.",
        });
      }

      // verify that cardid belong to projectid
      const card = await prisma.card.findFirst({
        where: {
          id: cardId,
          column: {
            projectId: projectId,
          },
        },
      });

      if (!card) {
        return res.status(404).json({ message: "Card not found" });
      }

      // retrieve collborators that card have
      const collaborators = await prisma.cardCollaborator.findMany({
        where: {
          cardId: cardId,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          addedAt: "asc",
        },
      });

      // send collaborators
      return res.status(200).json(collaborators);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
