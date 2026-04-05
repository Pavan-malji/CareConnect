const Request = require("../models/Request");
const User = require("../models/User");
const { findBestVolunteer } = require("../utils/matchLogic");

const isSameId = (a, b) => String(a) === String(b);

const canAccessTracking = (user, request) => {
  if (!user || !request) return false;

  if (user.role === "admin") return true;

  const isRequester = request.requester && isSameId(request.requester, user._id);
  const isAssignedVolunteer =
    request.assignedVolunteer && isSameId(request.assignedVolunteer, user._id);

  return isRequester || isAssignedVolunteer;
};

const emitTrackingEvent = (req, requestId, payload) => {
  const io = req.app.get("io");
  if (!io) return;

  io.to(`request:${requestId}`).emit("tracking:update", payload);
};

const createRequest = async (req, res, next) => {
  try {
    const { title, type, description, location, locationAddress } = req.body;

    const request = await Request.create({
      title,
      type,
      description,
      requester: req.user._id,
      location,
      locationAddress,
    });

    res.status(201).json(request);
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === "requester") {
      filter = { requester: req.user._id };
    }

    if (req.user.role === "volunteer") {
      filter = {
        $or: [{ status: "pending" }, { assignedVolunteer: req.user._id }],
      };
    }

    const requests = await Request.find(filter)
      .sort({ createdAt: -1 })
      .populate(
      "assignedVolunteer",
      "name role location skills available"
      )
      .populate("requester", "name role location");

    res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

const updateRequestStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (
      req.user.role === "volunteer" &&
      (!request.assignedVolunteer ||
        !isSameId(request.assignedVolunteer, req.user._id))
    ) {
      return res.status(403).json({ message: "Forbidden: not your request" });
    }

    request.status = status;
    await request.save();

    emitTrackingEvent(req, request._id, {
      type: "status",
      requestId: request._id,
      status: request.status,
    });

    return res.status(200).json(request);
  } catch (error) {
    next(error);
  }
};

const assignVolunteerToRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { volunteerId } = req.body;

    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    const volunteer = await User.findById(volunteerId);
    if (!volunteer || volunteer.role !== "volunteer") {
      return res.status(400).json({ message: "Invalid volunteer selected" });
    }

    // Admin assignment can override any previous assignment.
    request.assignedVolunteer = volunteer._id;
    request.status = "accepted";
    await request.save();

    emitTrackingEvent(req, request._id, {
      type: "assignment",
      requestId: request._id,
      assignedVolunteer: volunteer._id,
      status: request.status,
    });

    return res.status(200).json(request);
  } catch (error) {
    next(error);
  }
};

const acceptRequestByVolunteer = async (req, res, next) => {
  try {
    const { id } = req.params;

    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // Volunteer can only accept unassigned pending requests.
    if (request.status !== "pending" || request.assignedVolunteer) {
      return res.status(400).json({
        message: "Request is already accepted or completed",
      });
    }

    request.assignedVolunteer = req.user._id;
    request.status = "accepted";
    await request.save();

    emitTrackingEvent(req, request._id, {
      type: "assignment",
      requestId: request._id,
      assignedVolunteer: req.user._id,
      status: request.status,
    });

    return res.status(200).json(request);
  } catch (error) {
    next(error);
  }
};

const getRequestBestMatch = async (req, res, next) => {
  try {
    const { id } = req.params;

    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    const volunteers = await User.find({ role: "volunteer" });
    const bestMatch = findBestVolunteer(request, volunteers);

    if (!bestMatch) {
      return res
        .status(404)
        .json({ message: "No matching volunteer found", bestMatch: null });
    }

    return res.status(200).json({
      requestId: request._id,
      bestVolunteer: bestMatch.volunteer,
      score: bestMatch.score,
    });
  } catch (error) {
    next(error);
  }
};

const getRequestTracking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const request = await Request.findById(id)
      .populate("requester", "name role location")
      .populate("assignedVolunteer", "name role location");

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!canAccessTracking(req.user, request)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.status(200).json({
      requestId: request._id,
      title: request.title,
      type: request.type,
      status: request.status,
      location: request.location,
      locationAddress: request.locationAddress,
      requester: request.requester,
      assignedVolunteer: request.assignedVolunteer,
      updatedAt: request.updatedAt,
    });
  } catch (error) {
    next(error);
  }
};

const updateRequestLocation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { location, locationAddress } = req.body;

    if (!location || location.lat === undefined || location.lng === undefined) {
      return res.status(400).json({ message: "location.lat and location.lng are required" });
    }

    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    const canEdit =
      req.user.role === "admin" ||
      (request.requester && isSameId(request.requester, req.user._id));

    if (!canEdit) {
      return res.status(403).json({ message: "Forbidden" });
    }

    request.location = location;
    if (typeof locationAddress === "string") {
      request.locationAddress = locationAddress;
    }

    await request.save();

    emitTrackingEvent(req, request._id, {
      type: "request-location",
      requestId: request._id,
      location: request.location,
      locationAddress: request.locationAddress,
      updatedAt: request.updatedAt,
    });

    return res.status(200).json(request);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getAllRequests,
  updateRequestStatus,
  assignVolunteerToRequest,
  acceptRequestByVolunteer,
  getRequestBestMatch,
  getRequestTracking,
  updateRequestLocation,
};
