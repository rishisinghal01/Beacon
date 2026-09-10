import mongoose from "mongoose";

const environmentSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    name: { type: String, required: true },
    key: { type: String, required: true, enum: ["development", "staging", "production"] },
    sdkKeys: [
      { type: String } // Will expand on this in SDK phase
    ]
  },
  { timestamps: true }
);

environmentSchema.index({ projectId: 1, key: 1 }, { unique: true });

export default mongoose.model("Environment", environmentSchema);
