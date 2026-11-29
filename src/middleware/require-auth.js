// function that check that the user is logged in by checking the session
export function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({
      message: "You must log in.",
    });
  }
  next();
}

export function requirePageAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/login");
  }

  next();
}
