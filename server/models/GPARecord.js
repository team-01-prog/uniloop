import mongoose from "mongoose";

// REQUIREMENT: Section D — GPARecord stores a user's GPA calculation and course details.
const gpaRecordSchema = new mongoose.Schema({
  semester: { type: String, required: true, trim: true, maxlength: 50 },
  courses: [{
    courseName: { type: String, trim: true, required: true },
    creditHours: { type: Number, min: 1, max: 6, required: true },
    gradePoints: { type: Number, min: 0, max: 4, required: true }
  }],
  gpa: { type: Number, min: 0, max: 4, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("GPARecord", gpaRecordSchema);
