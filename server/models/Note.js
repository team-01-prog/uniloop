import mongoose from "mongoose";

// REQUIREMENT: Section D — Note collection stores Notes Hub entries with validation and timestamps.
// REQUIREMENT: Section D — createdBy connects each note to its owner in the User collection.
const noteSchema = new mongoose.Schema({
  title: { type: String, required: [true, "Title is required."], trim: true, minlength: 2, maxlength: 100 },
  course: { type: String, required: [true, "Course is required."], trim: true, maxlength: 80 },
  resourceType: { type: String, enum: ["offline", "online"], default: "offline" },
  link: { type: String, trim: true, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("Note", noteSchema);
