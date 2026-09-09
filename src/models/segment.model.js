import mongoose from "mongoose";

const segmentRuleSchema = new mongoose.Schema({
  attribute: { type: String, required: true },
  operator: { type: String, required: true, enum: ["equals", "contains", "in"] },
  value: { type: mongoose.Schema.Types.Mixed, required: true }
}, { _id: false });

const segmentSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  name: { type: String, required: true },
  key: { type: String, required: true },
  description: { type: String, default: "" },
  rules: [segmentRuleSchema]
}, { timestamps: true });

segmentSchema.index({ projectId: 1, key: 1 }, { unique: true });

export default mongoose.model("Segment", segmentSchema);
