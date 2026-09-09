import mongoose from "mongoose";

const environmentConfigSchema = new mongoose.Schema({
  enabled: { type: Boolean, default: false },
  defaultValue: { type: Boolean, default: false },
  rolloutPercentage: { type: Number, default: 0, min: 0, max: 100 },
  rules: { type: Array, default: [] }
}, { _id: false });

const flagSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  key: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  environments: {
    type: Map,
    of: environmentConfigSchema,
    default: {}
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

// Ensure flag key is unique within a project
flagSchema.index({ projectId: 1, key: 1 }, { unique: true });

export default mongoose.model("Flag", flagSchema);
