import { Router } from "express";
import prisma from "../lib/prisma";
import path from "node:path";

import { privatePath } from "../config/paths";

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

export default router;
