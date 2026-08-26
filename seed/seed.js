const dotenv = require("dotenv");
const mongoose = require("mongoose");

const connectDB = require("../config/db");

const User = require("../models/User");
const Event = require("../models/Event");
const Category = require("../models/Category");
const Registration = require("../models/Registration");
const Message = require("../models/Message");

dotenv.config();

const seedData = async () => {
  try {
    // =========================
    // Validate environment variables
    // =========================

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    if (!process.env.ADMIN_EMAIL) {
      throw new Error("ADMIN_EMAIL is missing from .env");
    }

    if (!process.env.ADMIN_PASSWORD) {
      throw new Error("ADMIN_PASSWORD is missing from .env");
    }

    // =========================
    // Connect to MongoDB
    // =========================

    await connectDB();

    console.log("Starting seed...");

    // =========================
    // 1. Delete old data
    // =========================

    await Message.deleteMany({});
    await Registration.deleteMany({});
    await Event.deleteMany({});
    await Category.deleteMany({});
    await User.deleteMany({});

    console.log("Old data deleted successfully");

    // =========================
    // 2. Create Admin User
    // =========================

    const admin = await User.create({
      name: "EventPulse Admin",
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: "admin",
    });

    console.log(`Admin created: ${admin.email}`);

    // =========================
    // 3. Create Categories
    // =========================

    const categories = await Category.insertMany([
      {
        name: "Music",
        description: "Music concerts, festivals and live performances",
      },
      {
        name: "Tech",
        description: "Technology, programming and software events",
      },
      {
        name: "Sports",
        description: "Sports events, competitions and activities",
      },
    ]);

    console.log(`${categories.length} categories created`);

    const musicCategory = categories.find(
      (category) => category.name === "Music"
    );

    const techCategory = categories.find(
      (category) => category.name === "Tech"
    );

    const sportsCategory = categories.find(
      (category) => category.name === "Sports"
    );

    // =========================
    // 4. Create Events
    // =========================

    const events = await Event.insertMany([
      {
        title: "Cairo Music Festival",
        description:
          "A live music festival featuring local and international artists",
        category: musicCategory._id,
        date: new Date("2027-01-15T18:00:00"),
        city: "Cairo",
        venue: "Cairo Opera House",
        capacity: 500,
        registrations: 0,
        organizer: admin._id,
      },

      {
        title: "Node.js Tech Workshop",
        description:
          "Learn how to build backend APIs using Node.js and Express",
        category: techCategory._id,
        date: new Date("2027-02-10T10:00:00"),
        city: "Cairo",
        venue: "Cairo Technology Center",
        capacity: 50,
        registrations: 0,
        organizer: admin._id,
      },

      {
        title: "Football Championship",
        description:
          "A competitive football championship featuring local teams",
        category: sportsCategory._id,
        date: new Date("2027-03-05T16:00:00"),
        city: "Alexandria",
        venue: "Alexandria Sports Club",
        capacity: 200,
        registrations: 0,
        organizer: admin._id,
      },

      {
        title: "JavaScript Conference",
        description:
          "A conference covering modern JavaScript and backend development",
        category: techCategory._id,
        date: new Date("2027-04-20T09:00:00"),
        city: "Giza",
        venue: "Giza Technology Hub",
        capacity: 200,
        registrations: 0,
        organizer: admin._id,
      },
    ]);

    console.log(`${events.length} events created`);

    // =========================
    // 5. Finish
    // =========================

    console.log("Seed completed successfully!");

    await mongoose.connection.close();

    console.log("Database connection closed");

    process.exit(0);
  } catch (error) {
    console.error("Seed failed:");
    console.error(error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }

    process.exit(1);
  }
};

seedData();