require("dotenv").config();

const http = require("http");
const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const mongoSanitize = require("express-mongo-sanitize");
const swaggerUi = require("swagger-ui-express");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const swaggerDocument = require("./config/swagger");

const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const messageRoutes = require("./routes/messageRoutes");
const announcementRoutes = require("./routes/announcementRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// =========================
// Middleware
// =========================

app.use(morgan("dev"));

app.use(express.json());

// Express 5 makes req.query read-only.
// Make it writable for express-mongo-sanitize.
app.use((req, res, next) => {
  Object.defineProperty(req, "query", {
    value: req.query,
    writable: true,
    configurable: true,
    enumerable: true,
  });

  next();
});

// Prevent MongoDB injection
app.use(mongoSanitize());

// =========================
// Swagger Documentation
// =========================

// Swagger JSON specification
app.get("/api-docs/swagger.json", (req, res) => {
  res.status(200).json(swaggerDocument);
});

// Swagger UI
app.get("/api-docs", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />

        <title>EventPulse API Documentation</title>

        <link
          rel="stylesheet"
          href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
        />
      </head>

      <body>
        <div id="swagger-ui"></div>

        <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>

        <script>
          window.onload = function () {
            SwaggerUIBundle({
              url: "/api-docs/swagger.json",
              dom_id: "#swagger-ui",
              deepLinking: true,
              presets: [
                SwaggerUIBundle.presets.apis
              ],
              layout: "BaseLayout"
            });
          };
        </script>
      </body>
    </html>
  `);
});
// =========================
// HTTP Server
// =========================

const httpServer = http.createServer(app);

// =========================
// Socket.io
// =========================

const io = new Server(httpServer, {
  cors: {
    origin: "*",
  },
});

// Make io available inside controllers
app.set("io", io);

// =========================
// Socket.io Connections
// =========================

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // Join event room
  socket.on("join-event", (eventId) => {
    if (!eventId) {
      return;
    }

    socket.join(eventId);

    console.log(
      `Socket ${socket.id} joined event room: ${eventId}`
    );
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// =========================
// Database Connection
// =========================

// Important for Vercel/serverless.
//
// Vercel imports app.js without running startServer(),
// so the database connection is ensured before requests.

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection error:");
    console.error(error.message);

    return res.status(503).json({
      status: "fail",
      message: "Database connection failed",
    });
  }
});

// =========================
// Health Check
// =========================

app.get("/health", async (req, res) => {
  let databaseStatus = "disconnected";

  try {
    if (
      mongoose.connection.readyState === 1 &&
      mongoose.connection.db
    ) {
      await mongoose.connection.db.admin().ping();
      databaseStatus = "connected";
    }
  } catch (error) {
    databaseStatus = "disconnected";
  }

  res.status(200).json({
    status: "ok",
    environment: process.env.NODE_ENV || "development",
    uptime: process.uptime(),
    database: databaseStatus,
  });
});

// =========================
// Routes
// =========================

app.use("/api/auth", authRoutes);

app.use("/api/events", eventRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/registrations", registrationRoutes);

app.use("/api/messages", messageRoutes);

app.use("/api/announcements", announcementRoutes);

// =========================
// Home Route
// =========================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EventPulse API is running",
  });
});

// =========================
// 404 Handler
// =========================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// =========================
// Global Error Handler
// MUST BE LAST
// =========================

app.use(errorMiddleware);

// =========================
// Start Server
// =========================

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:");
    console.error(error.message);

    process.exit(1);
  }
};

// =========================
// Only start server directly
// =========================

// Local development:
// npm run dev
//
// Jest:
// require("./app")
// does NOT start the HTTP server.
//
// Vercel:
// imports app.js as a serverless application.

if (require.main === module) {
  startServer();
}

// =========================
// Export app
// =========================

module.exports = app;