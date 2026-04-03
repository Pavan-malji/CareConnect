const express = require("express");
const {
  createRequest,
  getAllRequests,
  updateRequestStatus,
  assignVolunteerToRequest,
  acceptRequestByVolunteer,
  getRequestBestMatch,
} = require("../controllers/requestController");
const { protect, authorizeRoles } = require("../utils/authMiddleware");

const router = express.Router();

router.post("/", protect, authorizeRoles("requester", "admin"), createRequest);
router.get("/", protect, getAllRequests);
router.put("/:id/accept", protect, authorizeRoles("volunteer"), acceptRequestByVolunteer);
router.put("/:id/status", protect, authorizeRoles("admin", "volunteer"), updateRequestStatus);
router.put("/:id/assign", protect, authorizeRoles("admin"), assignVolunteerToRequest);
router.get("/:id/match", protect, authorizeRoles("admin"), getRequestBestMatch);

module.exports = router;
