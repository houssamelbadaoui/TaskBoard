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

// POST endpoint to save a new collaborator
router.post(
  "/projects/:projectId/cards/:cardId/collaborators",
  async (req, res, next) => {
    try {
      // ids
      const projectId = Number(req.params.projectId);
      const cardId = Number(req.params.cardId);
      const userId = req.session.userId;

      // email sent in the body
      const { email } = req.body;

      // verify project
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

      // verify thr card
      const card = await prisma.card.findFirst({
        where: {
          id: cardId,
          column: {
            projectId: projectId,
          },
        },
      });
      if (!card) {
        return res.status(404).json({
          message: "Card not found.",
        });
      }

      // find the collaborator using the email
      const collaborator = await prisma.user.findUnique({
        where: {
          email: email,
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });
      if (!collaborator) {
        return res.status(404).json({
          message: "No registered user exists with this email.",
        });
      }

      // validate that collaborator is not the same as the owner
      if (collaborator.id === userId) {
        return res.status(400).json({
          message: "This email belongs to the project owner.",
        });
      }

      // check whether the user is already a collaborator
      const existingColl = await prisma.cardCollaborator.findUnique({
        where: {
          cardId_userId: {
            cardId: cardId,
            userId: collaborator.id,
          },
        },
      });
      if (existingColl) {
        return res.status(409).json({
          message: "This user is already collaborating on this card.",
        });
      }

      // after all validation we create new collaborator
      const newCollaborator = await prisma.cardCollaborator.create({
        data: {
          cardId: cardId,
          userId: collaborator.id,
        },
      });

      return res
        .status(200)
        .json({ message: "Collaborator added successfully" });
    } catch (error) {
      next(error);
    }
  },
);

// api endpoint to remove a collaborator from a card
router.delete(
  "/:cardId/collaborators/:collaboratorId",
  async (req, res, next) => {
    try {
      // card id and collaborator id from params
      const cardId = Number(req.params.cardId);
      const collaboratorId = Number(req.params.collaboratorId);

      // user id from session
      const userId = req.session.userId;

      // find the card
      const card = await prisma.card.findFirst({
        where: {
          id: cardId,
          ownerId: userId,
        },
      });

      if (!card) {
        return res.status(404).json({ message: "Card not found" });
      }

      // delete collaborator
      const result = await prisma.cardCollaborator.deleteMany({
        where: {
          cardId: cardId,
          userId: collaboratorId,
        },
      });

      if (result.count === 0) {
        return res.status(404).json({
          message: "This user is not a collaborator on this card.",
        });
      }

      return res.status(200).json({
        message: "Collaborator removed successfully.",
      });
    } catch (error) {
      next(error);
    }
  },
);
export default router;
