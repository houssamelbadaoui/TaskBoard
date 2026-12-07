import express from "express";
import session from "express-session";
import path from "node:path";

import registerRoute from "./routes/auth.register"; // endpoint for registration
import loginRoute from "./routes/auth.login";

import projectsRoute from "./routes/projects.route";
import cardsRoute from "./routes/cards.route";

import projectRoute from "./routes/project.route";

import { requireAuth, requirePageAuth } from "./middleware/require-auth";

import { publicPath, privatePath } from "./config/paths";

// collaborators router
import collaboratorsRoute from "./routes/collaborators.route";

import dashboardRoute from "./routes/dashboard.route";

const app = express();

// middleware to parse json request bodies
app.use(express.json());

//  Configure sessions middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

// mount register authentication route
app.use("/api/auth", registerRoute);

// mounth login route
app.use("/api/auth", loginRoute);

// serve the register page
app.get("/register", (req, res) => {
  res.sendFile(path.join(publicPath, "pages", "register.html"));
});

// serve the login page
app.get("/login", (req, res) => {
  res.sendFile(path.join(publicPath, "pages", "login.html"));
});

// protected dashboard page
app.get("/dashboard", requirePageAuth, (req, res) => {
  res.sendFile(path.join(privatePath, "pages", "dashboard.html"));
});

// projects page api
app.use("/api/projects", requireAuth, projectsRoute);

// protected collabiration cards
app.use("/api/cards", requireAuth, cardsRoute);

// mount project route
app.use("/projects", requirePageAuth, projectRoute);

// mounth collaborators route
app.use("/api", requireAuth, collaboratorsRoute);

app.use("/api/dashboard", requireAuth, dashboardRoute);

app.use(express.static(publicPath));

// handle unexpected errors
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: "An unexpected server error occurred",
  });
});

export default app;
