import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/user.models.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";

// REGISTER USER
export const register = asyncHandler(async (req, res) => {
  try {
    const { email, password, role = "member", tenantId } = req.body;

    // Input validations
    if (!email || !password || !tenantId) {
      return res.status(400).json({ error: "Email, password and tenantId are required" });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long" });
    }

    // Check for duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: "Email already in use" });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({ email, password: hashed, role, tenantId });

    // Return safe user object (don’t expose password hash)
    const safeUser = {
      id: user._id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      createdAt: user.createdAt,
    };

    return res.status(201).json(safeUser);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
})
//  LOGIN USER
export const login = asyncHandler(async (req , res) => {
  try {
    const { email, password } = req.body;

    // Input validations
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Compare password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    // Generate JWT
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not set");
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, tenantId: user.tenantId },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
})