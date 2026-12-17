import mongoose from "mongoose";

// REQUIREMENT: Section D — SmartUpdate collection stores a student's academic deadlines.
const smartUpdateSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  deadline: { type: Date, required: true },
  done: { type: Boolean, default: false },
  sent: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("SmartUpdate", smartUpdateSchema);
