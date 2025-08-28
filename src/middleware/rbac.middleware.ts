
export const requireRole = (role: "admin" | "member") => {
  return (req: any, res, next) => {
    if (req.user.role !== role) return res.status(403).json({ error: "Forbidden" });
    next();
  };
};
