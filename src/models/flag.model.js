import mongoose from "mongoose";

const flagSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, default: "" },
  isEnabled: { type: Boolean, default: false },
  rolloutPercentage: { type: Number, default: 0, min: 0, max: 100 },
}, { timestamps: true });

export default mongoose.model("Flag", flagSchema);
