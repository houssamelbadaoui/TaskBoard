import { Router } from "express";

const router = Router();

// POST logout
router.post("/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("connect.sid");

    return res.status(200).json({ message: "Logged out successfully" });
  });
});

export default router;
