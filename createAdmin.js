const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({
      email: "admin@test.com",
    }).select("+password");

    if (existingAdmin) {
      existingAdmin.name = "EventPulse Admin";
      existingAdmin.password = "Admin12345";
      existingAdmin.role = "admin";

      await existingAdmin.save();

      console.log("Admin updated successfully");
    } else {
      await User.create({
        name: "EventPulse Admin",
        email: "admin@test.com",
        password: "Admin12345",
        role: "admin",
      });

      console.log("Admin created successfully");
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

createAdmin();