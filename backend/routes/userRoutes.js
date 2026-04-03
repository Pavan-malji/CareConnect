const express = require("express");
const {
  registerUser,
  loginUser,
  getAllUsers,
  updateLocation,
} = require("../controllers/userController");
const { protect, authorizeRoles } = require("../utils/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/", protect, authorizeRoles("admin"), getAllUsers);
router.put("/location", protect, updateLocation);

module.exports = router;
