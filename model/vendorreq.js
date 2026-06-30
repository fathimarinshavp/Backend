


import mongoose from "mongoose";

const vendorRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  status: {
    type: String,
    default: "pending"
  }
});

const vendorRequest = mongoose.model("vendorRequest", vendorRequestSchema);

export default vendorRequest;