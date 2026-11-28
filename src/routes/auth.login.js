import { Router } from "express";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma";

import { loginSchema } from "../zodSchemas/auth.schema";

const router = Router();

router.post("/login", async (req, res, next) => {
  try {
    // validate the data
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid login data.",
        errors: result.error.issues,
      });
    }

    // retieve the validated data
    const { email, password } = result.data;

    // find the user using the email
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    // validate user exists
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // w compare submitted password with stored hashed password
    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // now after successfult authentication we generate a new session ID
    req.session.regenerate((error) => {
      if (error) {
        return next(error);
      }

      // store user id in the session
      req.session.userId = user.id;

      // save the session
      req.session.save((error) => {
        if (error) {
          return next(error);
        }

        // send response
        return res.status(200).json({
          message: "Login successful.",
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        });
      });
    });
  } catch (error) {
    next(error);
  }
});

export default router;
