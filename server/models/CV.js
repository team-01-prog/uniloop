import mongoose from "mongoose";

// CV Builder records belong to the signed-in user.
const cvSchema = new mongoose.Schema({
  name: { type: String, trim: true, default: "", maxlength: 100 },
  email: { type: String, trim: true, lowercase: true, default: "", maxlength: 160 },
  phone: { type: String, trim: true, default: "", maxlength: 40 },
  education: { type: String, trim: true, default: "", maxlength: 5000 },
  skills: { type: String, trim: true, default: "", maxlength: 3000 },
  experience: { type: String, trim: true, default: "", maxlength: 5000 },
  projects: { type: String, trim: true, default: "", maxlength: 5000 },
  template: { type: String, trim: true, default: "classic" },
  color: { type: String, trim: true, default: "#2f6bff" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("CV", cvSchema);
