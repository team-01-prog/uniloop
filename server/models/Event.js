import mongoose from "mongoose";

// REQUIREMENT: Section D — second main project collection with validation and timestamps.
// REQUIREMENT: Section D — createdBy is a user relationship using ref.
const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Event name is required."],
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  date: {
    type: String,
    required: [true, "Event date is required."]
  },
  type: {
    type: String,
    enum: ["campus", "online"],
    default: "campus"
  },
  campus: { type: String, trim: true, default: "" },
  venue: { type: String, trim: true, default: "" },
  map: { type: String, trim: true, default: "" },
  link: { type: String, trim: true, default: "" },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false
  }
}, { timestamps: true });

export default mongoose.model("Event", eventSchema);
