import { Router } from "express";
import prisma from "../lib/prisma";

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

export default router;
