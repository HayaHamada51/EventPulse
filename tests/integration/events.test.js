const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../app");
const connectDB = require("../../config/db");

const Event = require("../../models/Event");
const Category = require("../../models/Category");

let adminToken;
let createdEventId;

beforeAll(async () => {
  await connectDB();

  // =========================
  // Login using admin credentials
  // from .env
  // =========================

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });

  if (loginResponse.statusCode !== 200) {
    throw new Error(
      `Admin login failed: ${JSON.stringify(loginResponse.body)}`
    );
  }

  adminToken = loginResponse.body.token;
});

afterAll(async () => {
  // =========================
  // Delete test event
  // =========================

  if (createdEventId) {
    await Event.findByIdAndDelete(createdEventId);
  }

  await mongoose.connection.close();
});

describe("Events API", () => {
  // =========================
  // GET all events
  // =========================

  test("GET /api/events should return 200", async () => {
    const response = await request(app)
      .get("/api/events");

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  // =========================
  // GET single event
  // =========================

  test("GET /api/events/:id should return 200", async () => {
    const event = await Event.findOne();

    expect(event).not.toBeNull();

    const response = await request(app)
      .get(`/api/events/${event._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.data._id).toBe(event._id.toString());
  });

  // =========================
  // POST without authentication
  // =========================

  test("POST /api/events without authentication should return 401", async () => {
    const response = await request(app)
      .post("/api/events")
      .send({
        title: "Test Event",
        description: "Test Description",
        category: "507f1f77bcf86cd799439011",
        date: "2027-01-15",
        city: "Cairo",
        venue: "Test Venue",
        capacity: 50,
      });

    expect(response.statusCode).toBe(401);
  });

  // =========================
  // POST with invalid data
  // =========================

  test("POST /api/events with invalid data should return 422", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "",
        category: "invalid-id",
        date: "invalid-date",
        capacity: -5,
      });

    expect(response.statusCode).toBe(422);
    expect(response.body.status).toBe("fail");
    expect(Array.isArray(response.body.errors)).toBe(true);
  });

  // =========================
  // POST create event
  // =========================

  test("POST /api/events should create an event successfully", async () => {
    const category = await Category.findOne();

    expect(category).not.toBeNull();

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Integration Test Event",
        description: "Event created during integration testing",
        category: category._id.toString(),
        date: "2027-01-15",
        city: "Cairo",
        venue: "Test Venue",
        capacity: 50,
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.data).toBeDefined();
    expect(response.body.data.title).toBe("Integration Test Event");

    createdEventId = response.body.data._id;
  });
});