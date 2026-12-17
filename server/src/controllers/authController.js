
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000,
};

// REGISTER EMPLOYEE
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 50 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Public registration always creates a viewer.
    // Never accept a role from the request body.
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
      role: "viewer",
    });

    const token = generateToken(user._id);
    res.cookie("token", token, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register user.",
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    const token = generateToken(user._id);
    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in.",
    });
  }
};

// LOGOUT
const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

// GET CURRENT USER
const me = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
};

// GET ACTIVE ENGINEERS
const getEngineers = async (req, res) => {
  try {
    const engineers = await User.find({
      role: "engineer",
      isActive: true,
    })
      .select("name email role")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: engineers.length,
      engineers,
    });
  } catch (error) {
    console.error("Get engineers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve engineers.",
    });
  }
};

// ADMIN: GET ALL USERS
const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role isActive createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
};

// ADMIN: CREATE ENGINEER
const createEngineer = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (name.trim().length < 2 || name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 50 characters.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    const engineer = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "engineer",
    });

    return res.status(201).json({
      success: true,
      message: "Engineer account created successfully.",
      user: {
        id: engineer._id,
        name: engineer.name,
        email: engineer.email,
        role: engineer.role,
        isActive: engineer.isActive,
      },
    });
  } catch (error) {
    console.error("Create engineer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create engineer account.",
    });
  }
};

// ADMIN: UPDATE USER ROLE / ACCOUNT STATUS
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, isActive } = req.body;

    if (!mongoose.isValidObjectId(id) || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (role === undefined && isActive === undefined) {
      return res.status(400).json({
        success: false,
        message: "No update fields provided.",
      });
    }

    if (
      role !== undefined &&
      !["viewer", "engineer"].includes(role)
    ) {
      return res.status(400).json({
        success: false,
        message: "Only viewer and engineer roles can be assigned here.",
      });
    }

    if (
      isActive !== undefined &&
      typeof isActive !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean.",
      });
    }

    // Prevent changing the current administrator.
    if (String(req.user._id) === id) {
      return res.status(403).json({
        success: false,
        message: "You cannot modify your own account here.",
      });
    }

    const targetUser = await User.findById(id);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Never allow this endpoint to modify another admin.
    if (targetUser.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator accounts cannot be modified here.",
      });
    }

    if (role !== undefined) {
      targetUser.role = role;
    }

    if (isActive !== undefined) {
      targetUser.isActive = isActive;
    }

    await targetUser.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      user: {
        id: targetUser._id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
        isActive: targetUser.isActive,
      },
    });
  } catch (error) {
    console.error("Update user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user.",
    });
  }
};

module.exports = {
  register,
  login,
  logout,
  me,
  getEngineers,
  getUsers,
  createEngineer,
  updateUser,
};
