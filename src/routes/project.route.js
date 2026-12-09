import { Router } from "express";
import prisma from "../lib/prisma";
import path from "node:path";

import { privatePath } from "../config/paths";

import { createTaskSchema } from "../zodSchemas/card.validation"; // validate adding tasks input
import { number } from "zod";

const router = Router();

// api endpoint to return project page, we get project id from params of the URL
router.get("/:projectId", async (req, res, next) => {
  try {
    // retrieve the project id from params
    const projectId = Number(req.params.projectId);

    // user id from session
    const userId = req.session.userId;

    // validate that project id is a number and is valid
    if (!Number.isInteger(projectId) || projectId < 0) {
      return res.status(404).send("Project not found.");
    }

    // find project in db and check that it owned by the logged in user
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        ownerId: userId,
      },
    });

    if (!project) {
      return res.status(404).send("Project not found.");
    }

    return res.sendFile(path.join(privatePath, "pages", "project.html"));
  } catch (error) {
    next(error);
  }
});

//  GET project details, to render the name and project details on the project page
router.get("/:projectId/details", async (req, res, next) => {
  try {
    // get project id
    const projectId = Number(req.params.projectId);
    const userId = req.session.userId; // user id from the session

    // we find the project in db and validate that it belongs to the userId
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        ownerId: userId,
      },
      select: {
        id: true,
        name: true,
        description: true,
      },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    return res.status(200).json(project);
  } catch (error) {
    next(error);
  }
});

// POST to create a new task TODO
router.post("/:projectId/cards", async (req, res, next) => {
  try {
    // validate the project id
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    // validate the body using zod
    const validatedBody = createTaskSchema.safeParse(req.body);

    if (!validatedBody.success) {
      return res.status(400).json({
        message: "Invalid task data.",
        errors: validatedBody.error.issues,
      });
    }

    // retrieve the validated data
    const { title, description, objectives, column } = validatedBody.data;

    // get the users id from thr session
    const userId = req.session.userId;

    // verify the the project belong to the user
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        ownerId: userId,
      },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    // find the todo column that belong to this project
    const targetColumn = await prisma.column.findUnique({
      where: {
        projectId_name: {
          projectId: projectId,
          name: column,
        },
      },
    });

    if (!targetColumn) {
      return res.status(404).json({
        message: "To do column not found.",
      });
    }

    // create the card and its objetives
    const card = await prisma.card.create({
      data: {
        title,
        description,
        ownerId: userId,
        columnId: targetColumn.id,

        objectives: {
          create: objectives.map((objective) => ({
            description: objective,
          })),
        },
      },
      include: {
        objectives: true,
      },
    });

    return res.status(201).json({
      message: "Task created successfully.",
      card,
    });
  } catch (error) {
    next(error);
  }
});

// GET endpoint to get a projects cards, all cards
router.get("/:projectId/cards", async (req, res, next) => {
  try {
    // project ID
    const projectId = Number(req.params.projectId);

    // user id
    const userId = req.session.userId;

    // validate that the project belong to that user
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        ownerId: userId,
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // now we retrieve all cards belonging to that project
    const cards = await prisma.card.findMany({
      where: {
        column: {
          projectId: projectId,
        },
      },
      include: {
        column: {
          // we include the column name
          select: {
            name: true,
          },
        },
        objectives: {
          // objectives
          select: {
            id: true,
            description: true,
            isCompleted: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json(cards);
  } catch (error) {
    next(error);
  }
});

// DELETE endpoint
router.delete("/:projectId/cards/:cardId", async (req, res, next) => {
  try {
    // get card id and project id from params
    const projectId = Number(req.params.projectId);
    const cardId = Number(req.params.cardId);

    // user id from the session
    const userId = req.session.userId;

    // verify that the project belong to that user
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        ownerId: userId,
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // find the card and validate that it belongs to that project
    const card = await prisma.card.findFirst({
      where: {
        id: cardId,
        ownerId: userId,
        column: {
          projectId: projectId,
        },
      },
    });

    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    // delete the card
    await prisma.card.delete({
      where: {
        id: cardId,
      },
    });

    return res.status(200).json({
      message: "Card deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

// PATCH endpoint to move a card from column to another
router.patch("/:projectId/cards/:cardId/move", async (req, res, next) => {
  try {
    // get project id and card id from params
    const projectId = Number(req.params.projectId);
    const cardId = Number(req.params.cardId);

    // user id from the session
    const userId = req.session.userId;

    // read column from the body
    const { column } = req.body;

    // we only allow moves into to do and doing and done
    if (!["To do", "Doing", "Done"].includes(column)) {
      return res.status(400).json({
        message: "Invalid destination column.",
      });
    }

    // check project belong to the user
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

    // Find the card in this project, owned by this user
    const card = await prisma.card.findFirst({
      where: {
        id: cardId,
        ownerId: userId,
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

    // Find the destination column belonging to this project
    const targetColumn = await prisma.column.findUnique({
      where: {
        projectId_name: {
          projectId,
          name: column,
        },
      },
    });

    if (!targetColumn) {
      return res.status(404).json({
        message: "Destination column not found.",
      });
    }

    // Update the card's column
    const updatedCard = await prisma.card.update({
      where: {
        id: cardId,
      },
      data: {
        columnId: targetColumn.id,
      },
    });

    return res.status(200).json({
      message: "Card moved successfully.",
      card: updatedCard,
    });
  } catch (error) {
    next(error);
  }
});

// get endpoint to get a card details, owner of the card and collaborator also can use this api endpoint
router.get("/:projectId/cards/:cardId", async (req, res, next) => {
  try {
    // ids
    const projectId = Number(req.params.projectId);
    const cardId = Number(req.params.cardId);
    const userId = req.session.userId;

    // find card belonging to this project
    const card = await prisma.card.findFirst({
      where: {
        id: cardId,
        column: {
          projectId,
        },
      },
      select: {
        id: true,
        title: true,
        description: true,
        createdAt: true,

        ownerId: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },

        column: {
          select: {
            name: true,
            project: {
              select: {
                id: true,
                name: true,
                ownerId: true,
              },
            },
          },
        },

        objectives: {
          select: {
            id: true,
            description: true,
            isCompleted: true,
            completedAt: true,
            completedBy: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },

        collaborators: {
          select: {
            userId: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!card) {
      return res.status(404).json({
        message: "Card not found.",
      });
    }

    // now we validate that user is owner or collaborator
    const isCardOWner = card.ownerId === userId;
    const isCollaborator = card.collaborators.some(
      (collaborator) => collaborator.userId === userId,
    );

    if (!isCardOWner && !isCollaborator) {
      return res
        .status(403)
        .json({ message: "You dont have permission to access this card" });
    }
    const { ownerId, ...cardDetails } = card;

    return res.status(200).json({
      ...cardDetails,
      collaborators: card.collaborators.map(
        (collaboration) => collaboration.user,
      ),
      column: card.column,
    });
  } catch (error) {
    next(error);
  }
});

// Patch endpoint that receive the project id and card id and objective id and it complete or uncomplete an card objectives
router.patch(
  "/:projectId/cards/:cardId/objectives/:objectiveId",
  async (req, res, next) => {
    try {
      // ids
      const projectId = Number(req.params.projectId);
      const cardId = Number(req.params.cardId);
      const objectiveId = Number(req.params.objectiveId);
      const userId = req.session.userId;

      // body
      const { isCompleted } = req.body;

      // we validate that isCompleted is a boolean
      if (typeof isCompleted !== "boolean") {
        return res
          .status(400)
          .json({ message: "isCompleted must be a boolean" });
      }

      //  the card belongs to this project
      const card = await prisma.card.findFirst({
        where: {
          id: cardId,
          column: {
            projectId: projectId,
          },
        },
        select: {
          id: true,
          ownerId: true,
          collaborators: {
            select: {
              userId: true,
            },
          },
        },
      });

      if (!card) {
        return res.status(404).json({ message: "Card not found." });
      }

      // validate that the user is owner or is collaborating on this card
      const isCardOwner = card.ownerId === userId;
      const isCollaborator = card.collaborators.some(
        (collaborator) => collaborator.userId === userId,
      );

      if (!isCardOwner && !isCollaborator) {
        return res
          .status(403)
          .json({
            message: "You don´t have permission to update this objective.",
          });
      }
      // validate the objective belongs to this card
      const objective = await prisma.objective.findFirst({
        where: {
          id: objectiveId,
          cardId: cardId,
        },
      });

      if (!objective) {
        return res.status(404).json({ message: "Objective not found." });
      }

      // now after all the validation we update the objective
      const updateObjective = await prisma.objective.update({
        where: {
          id: objectiveId,
        },
        data: {
          isCompleted,
        },
      });

      return res.status(200).json({
        message: "Objective updated successfully",
        objective: updateObjective,
      });
    } catch (error) {
      next(error);
    }
  },
);
export default router;
