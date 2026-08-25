const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Attendee is required"],
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event is required"],
    },

    status: {
      type: String,
      enum: ["registered", "cancelled"],
      default: "registered",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent the same attendee from registering for the same event twice
registrationSchema.index(
  { event: 1, attendee: 1 },
  { unique: true }
);

module.exports = mongoose.model("Registration", registrationSchema);