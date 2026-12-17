
import mongoose from "mongoose";

// REQUIREMENT: Section D — StudyPlan stores daily schedules and exam countdowns.
const studyPlanSchema = new mongoose.Schema(
  {
    // Daily Study Schedule and Exam Countdown type.
    planType: {
      type: String,
      enum: ["daily", "exam"],
      required: true
    },

    // Daily Study Schedule fields.
    // Only subject and startTime are required for daily plans.
    subject: {
      type: String,
      trim: true,
      default: undefined
    },

    startTime: {
      type: String,
      default: undefined
    },

    // Daily Study Schedule completion status.
    completed: {
      type: Boolean,
      default: false
    },

    // Exam Countdown fields.
    examName: {
      type: String,
      trim: true,
      default: undefined
    },

    examDate: {
      type: Date,
      default: undefined
    },

    // Record owner: connects the study plan to its user.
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

// REQUIREMENT: Validate fields according to the selected plan type.
studyPlanSchema.pre("validate", function (next) {

  // Daily plan requires only subject and time.
  if (this.planType === "daily") {
    if (!this.subject || !this.startTime) {
      this.invalidate(
        "subject",
        "Subject and time are required for daily schedule."
      );
    }
  }

  // Exam plan requires exam name and exam date.
  if (this.planType === "exam") {
    if (!this.examName || !this.examDate) {
      this.invalidate(
        "examName",
        "Exam name and date are required."
      );
    }
  }

  next();
});

export default mongoose.model("StudyPlan", studyPlanSchema);
