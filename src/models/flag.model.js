import mongoose from "mongoose";

const flagRuleSchema = new mongoose.Schema({
  attribute: { type: String }, // e.g., 'country'
  operator: { type: String, enum: ["equals", "contains", "in"] },
  value: { type: mongoose.Schema.Types.Mixed },
  segmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Segment" },
  action: { type: Boolean, required: true }
}, { _id: false });

const environmentConfigSchema = new mongoose.Schema({
  enabled: { type: Boolean, default: false },
  defaultValue: { type: Boolean, default: false },
  rolloutPercentage: { type: Number, default: 0, min: 0, max: 100 },
  explicitTargets: {
    type: Map,
    of: Boolean,
    default: {}
  },
  rules: [flagRuleSchema]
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
