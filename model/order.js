
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: String,

    items: [
      {
        name: String,
        price: Number,
        quantity: Number
      }
    ],
    restaurantId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "resdata"
},

    address: {
      name: String,
      phone: String,
      street: String,
      city: String,
      pincode: String
    },

    paymentMethod: {
      type: String,
      enum: ["COD", "UPI", "CARD"],
      default: "COD"
    },

    paymentStatus: {
      type: String,
      default: "Pending"
    },

    orderStatus: {
      type: String,
      default: "Placed"
    },

    totalAmount: Number
  },
  { timestamps: true }
);

export default mongoose.model("orderdatas", orderSchema);