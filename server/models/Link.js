import mongoose from "mongoose";

const linkSchema = new mongoose.Schema(
  {
    // The unique index is what makes collision handling reliable: even if two
    // requests generate the same code at the same moment, only one insert wins.
    code: { type: String, required: true, unique: true, index: true },
    longUrl: { type: String, required: true },
    title: { type: String, default: "", trim: true },
    tags: { type: [String], default: [] },
    clicks: { type: Number, default: 0, min: 0 },
    lastClickAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    active: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

linkSchema.index({ createdBy: 1, createdAt: -1 });

export default mongoose.model("Link", linkSchema);
