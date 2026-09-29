import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    key: { type: String, required: true, unique: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        role: { type: String, enum: ["OWNER", "ADMIN", "DEVELOPER", "VIEWER"], default: "VIEWER" }
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema);
