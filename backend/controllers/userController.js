const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, location, skills, available } = req.body;
    const normalizedRole = role;

    if (!name || !email || !password || !role || !location) {
      return res.status(400).json({
        message: "name, email, password, role, and location are required",
      });
    }

    if (
      typeof location !== "object" ||
      location.lat === undefined ||
      location.lng === undefined
    ) {
      return res.status(400).json({
        message: "location must include lat and lng",
      });
    }

    // Admin accounts must be provisioned directly in DB by trusted operators.
    if (normalizedRole === "admin") {
      return res
        .status(403)
        .json({ message: "Admin registration is not allowed via API" });
    }

    if (!["volunteer", "requester"].includes(normalizedRole)) {
      return res.status(400).json({
        message: "Role must be either volunteer or requester",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password before storing it in DB.
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: normalizedRole,
      location,
      skills: Array.isArray(skills) ? skills : [],
      available,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      location: user.location,
      skills: user.skills,
      available: user.available,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }

    // Password is excluded by default, so explicitly select it for login.
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      location: user.location,
      skills: user.skills,
      available: user.available,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

const updateLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ message: "lat and lng are required" });
    }
    
    // Find user using their JWT token's _id
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.location = { lat, lng };
    await user.save();

    res.status(200).json({
      message: "Location updated successfully",
      location: user.location,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getAllUsers,
  updateLocation,
};
