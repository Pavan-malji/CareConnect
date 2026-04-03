const Request = require("../models/Request");
const User = require("../models/User");
const { findBestVolunteer } = require("../utils/matchLogic");

const createRequest = async (req, res, next) => {
  try {
    const { title, type, description, location } = req.body;

    const request = await Request.create({
      title,
      type,
      description,
      location,
    });

    res.status(201).json(request);
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await Request.find().populate(
      "assignedVolunteer",
      "name role location skills available"
    );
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

    request.status = status;
    await request.save();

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

module.exports = {
  createRequest,
  getAllRequests,
  updateRequestStatus,
  assignVolunteerToRequest,
  acceptRequestByVolunteer,
  getRequestBestMatch,
};
