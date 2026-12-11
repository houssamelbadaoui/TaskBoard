import { Router } from "express";
import prisma from "../lib/prisma";

import { createProjectSchema } from "../zodSchemas/project.schema"; // validating schema

const router = Router();

// create the get endpoint to get all projects
router.get("/", async (req, res, next) => {
  try {
    // we identify the logged in user using the session
    const userId = req.session.userId;

    // requireAuth will be protection that user is logged in

    const projects = await prisma.project.findMany({
      where: {
        ownerId: userId,
      },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({ projects });
  } catch (error) {
    next(error);
  }
});

// POST api endpoint to post and save a project
router.post("/", async (req, res, next) => {
  try {
    // validate the submited data
    const result = createProjectSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid project data.",
        errors: result.error.issues,
      });
    }

    // we get the validated data
    const { name, description } = result.data;

    // get the logged in user from the session
    const userId = req.session.userId;

    // create project and its default columns
    const project = await prisma.$transaction(async (tx) => {
      // first operation
      const newProject = await tx.project.create({
        data: {
          name,
          description: description || null,
          ownerId: userId,
        },
      });

      // create the project columns
      await tx.column.createMany({
        data: [
          { name: "Ideas", projectId: newProject.id },
          { name: "To do", projectId: newProject.id },
          { name: "Doing", projectId: newProject.id },
          { name: "Done", projectId: newProject.id },
        ],
      });

      return newProject;
    });

    return res.status(201).json({
      message: "Project created successfully",
      project: {
        id: project.id,
        name: project.name,
        description: project.description,
        createdAt: project.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// delete project endpoint
router.delete("/:projectId", async (req, res, next) => {
  try {
    // get project id from params  and user id from the session
    const projectId = Number(req.params.projectId);
    const userId = req.session.userId;

    // we delete only if this project belongs to the logged-in user
    const result = await prisma.project.deleteMany({
      where: {
        id: projectId,
        ownerId: userId,
      },
    });

    // if no project matched both conditions
    if (result.count === 0) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      message: "Project deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
