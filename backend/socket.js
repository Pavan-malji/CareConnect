const jwt = require("jsonwebtoken");
const Request = require("./models/Request");
const User = require("./models/User");

const isSameId = (a, b) => String(a) === String(b);

const canJoinTrackingRoom = (user, request) => {
  if (!user || !request) return false;

  if (user.role === "admin") return true;

  if (user.role === "requester") {
    return request.requester && isSameId(request.requester, user._id);
  }

  if (user.role === "volunteer") {
    return (
      (request.assignedVolunteer && isSameId(request.assignedVolunteer, user._id)) ||
      request.status === "pending"
    );
  }

  return false;
};

const setupSocketServer = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new Error("Unauthorized"));
      }

      socket.user = user;
      return next();
    } catch (error) {
      return next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("tracking:join", async ({ requestId }) => {
      if (!requestId) {
        socket.emit("tracking:error", { message: "requestId is required" });
        return;
      }

      const request = await Request.findById(requestId);
      if (!request || !canJoinTrackingRoom(socket.user, request)) {
        socket.emit("tracking:error", { message: "Forbidden" });
        return;
      }

      socket.join(`request:${requestId}`);

      socket.emit("tracking:joined", {
        requestId,
        userId: socket.user._id,
        role: socket.user.role,
      });
    });

    socket.on("tracking:leave", ({ requestId }) => {
      if (!requestId) return;
      socket.leave(`request:${requestId}`);
    });

    socket.on("tracking:location:update", async (payload = {}) => {
      const { requestId, lat, lng, locationAddress } = payload;

      if (!requestId || lat === undefined || lng === undefined) {
        socket.emit("tracking:error", {
          message: "requestId, lat and lng are required",
        });
        return;
      }

      const request = await Request.findById(requestId);
      if (!request) {
        socket.emit("tracking:error", { message: "Request not found" });
        return;
      }

      const isRequester =
        request.requester && isSameId(request.requester, socket.user._id);
      const isAssignedVolunteer =
        request.assignedVolunteer &&
        isSameId(request.assignedVolunteer, socket.user._id);

      if (socket.user.role === "requester" && !isRequester) {
        socket.emit("tracking:error", { message: "Forbidden" });
        return;
      }

      if (socket.user.role === "volunteer" && !isAssignedVolunteer) {
        socket.emit("tracking:error", { message: "Only assigned volunteer can share location" });
        return;
      }

      if (isRequester) {
        request.location = { lat, lng };
        if (typeof locationAddress === "string") {
          request.locationAddress = locationAddress;
        }
        await request.save();
      } else {
        socket.user.location = { lat, lng };
        await socket.user.save();
      }

      io.to(`request:${requestId}`).emit("tracking:update", {
        type: "live-location",
        requestId,
        actorRole: socket.user.role,
        actorId: socket.user._id,
        location: { lat, lng },
        locationAddress: isRequester ? request.locationAddress : undefined,
        updatedAt: new Date().toISOString(),
      });
    });
  });
};

module.exports = {
  setupSocketServer,
};
