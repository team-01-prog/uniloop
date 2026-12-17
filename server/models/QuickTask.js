import mongoose from "mongoose";

// REQUIREMENT: Section D — QuickTask stores a user's quick tasks.
// Each task belongs to the user who created it.
const quickTaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    dueDate: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("QuickTask", quickTaskSchema);