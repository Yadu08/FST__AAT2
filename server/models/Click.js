import mongoose from "mongoose";

const clickSchema = new mongoose.Schema(
  {
    link: { type: mongoose.Schema.Types.ObjectId, ref: "Link", required: true, index: true },
    at: { type: Date, default: Date.now, index: true },
    referrer: { type: String, default: "direct" },
    device: { type: String, default: "unknown" },
    browser: { type: String, default: "unknown" },
  },
  { versionKey: false },
);

export default mongoose.model("Click", clickSchema);
