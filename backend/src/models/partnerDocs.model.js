import mongoose from "mongoose";

const PartnerDocsSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["approved", "pending", "reject"],
      default: "pending",
    },
    rejectionReason: String,
    aadharUrl: String,
    rcUrl: String,
    licenseUrl: String,
  },
  { timestamps: true },
);

const PartnerDocs =
  mongoose.models.PartnerDocs ||
  mongoose.model("PartnerDocs", PartnerDocsSchema);
export default PartnerDocs;
