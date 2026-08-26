const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../app");
const connectDB = require("../../config/db");

const User = require("../../models/User");
const Category = require("../../models/Category");
const generateToken = require("../../utils/generateToken");

// Increase Jest timeout because integration tests connect to MongoDB Atlas
jest.setTimeout(30000);

let adminToken;
let attendeeToken;
let categoryId;
let createdEventId;

beforeAll(async () => {
  await connectDB();

  // Admin used to test protected write routes
  let admin = await User.findOne({
    email: "jest.admin@eventpulse.com",
  });

  if (!admin) {
    admin = await User.create({
      name: "Jest Admin",
      email: "jest.admin@eventpulse.com",
      password: "Admin12345",
      role: "admin",
    });
  }

  // Attendee used to test RBAC
  let attendee = await User.findOne({
    email: "jest.attendee@eventpulse.com",
  });

  if (!attendee) {
    attendee = await User.create({
      name: "Jest Attendee",
      email: "jest.attendee@eventpulse.com",
      password: "Attendee12345",
      role: "attendee",
    });
  }

  adminToken = generateToken(admin);
  attendeeToken = generateToken(attendee);

  // Test category
  let category = await Category.findOne({
    name: "Jest Category",
  });

  if (!category) {
    category = await Category.create({
      name: "Jest Category",
      description: "Category used by automated tests",
    });
  }

  categoryId = category._id.toString();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe("Events API", () => {
  test("GET /api/events should return 200 with pagination metadata", async () => {
    const response = await request(app).get(
      "/api/events?page=1&limit=5"
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.page).toBe(1);
    expect(response.body.limit).toBe(5);
    expect(response.body).toHaveProperty("total");
    expect(response.body).toHaveProperty("totalPages");
  });

  test("POST /api/events without authentication should return 401", async () => {
    const response = await request(app)
      .post("/api/events")
      .send({
        title: "Test Event",
        description: "Test Description",
        category: categoryId,
        date: "2027-01-15",
        city: "Cairo",
        venue: "Test Venue",
        capacity: 50,
      });

    expect(response.statusCode).toBe(401);
  });

  test("POST /api/events as attendee should return 403", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${attendeeToken}`)
      .send({
        title: "Test Event",
        description: "Test Description",
        category: categoryId,
        date: "2027-01-15",
        city: "Cairo",
        venue: "Test Venue",
        capacity: 50,
      });

    expect(response.statusCode).toBe(403);
  });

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

  test("POST /api/events as admin should create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Jest Integration Event",
        description: "Created by the automated test suite",
        category: categoryId,
        date: "2027-06-01",
        city: "Cairo",
        venue: "Jest Venue",
        capacity: 10,
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.data.registrations).toBe(0);

    createdEventId = response.body.data._id;
  });

  test("GET /api/events/:id should return the event with a populated category", async () => {
    const response = await request(app).get(
      `/api/events/${createdEventId}`
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.data.category).toHaveProperty("name");
  });

  test("GET /api/events?search= should search title and description", async () => {
    const byTitle = await request(app).get(
      "/api/events?search=jest integration"
    );

    const byDescription = await request(app).get(
      "/api/events?search=AUTOMATED"
    );

    expect(byTitle.body.total).toBeGreaterThan(0);
    expect(byDescription.body.total).toBeGreaterThan(0);
  });

  test("DELETE /api/events/:id as admin should delete the event", async () => {
    const response = await request(app)
      .delete(`/api/events/${createdEventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
  });
});