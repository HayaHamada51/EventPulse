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
        name: "Technology",
        description: "Technology and programming events",
      },
      {
        name: "Business",
        description: "Business, entrepreneurship and networking events",
      },
      {
        name: "Education",
        description: "Educational workshops and learning events",
      },
    ]);

    console.log(`${categories.length} categories created`);

    const technologyCategory = categories.find(
      (category) => category.name === "Technology"
    );

    const businessCategory = categories.find(
      (category) => category.name === "Business"
    );

    const educationCategory = categories.find(
      (category) => category.name === "Education"
    );

    // =========================
    // 4. Create Events
    // =========================

    const events = await Event.insertMany([
      {
        title: "Node.js Workshop",
        description: "Learn the basics of building APIs with Node.js",
        category: technologyCategory._id,
        date: new Date("2027-01-15T10:00:00"),
        city: "Cairo",
        venue: "Cairo Technology Center",
        capacity: 50,
        organizer: admin._id,
      },

      {
        title: "Entrepreneurship Meetup",
        description:
          "A networking event for young entrepreneurs and startup founders",
        category: businessCategory._id,
        date: new Date("2027-02-10T14:00:00"),
        city: "Giza",
        venue: "Giza Business Hub",
        capacity: 100,
        organizer: admin._id,
      },

      {
        title: "Web Development Bootcamp",
        description:
          "Introduction to modern web development technologies",
        category: educationCategory._id,
        date: new Date("2027-03-05T11:00:00"),
        city: "Alexandria",
        venue: "Alexandria Learning Center",
        capacity: 40,
        organizer: admin._id,
      },

      {
        title: "JavaScript Conference",
        description:
          "A conference covering modern JavaScript and backend development",
        category: technologyCategory._id,
        date: new Date("2027-04-20T09:00:00"),
        city: "Cairo",
        venue: "Cairo International Conference Center",
        capacity: 200,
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