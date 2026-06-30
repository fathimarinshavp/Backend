import mongoose from "mongoose";


const resSchema=new mongoose.Schema({

name:{type:String},
description:{type:String},
image:{type:String},
location:{type:String},
cuisinetype:{type:String},
rating:{type:Number},
ownerid:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
},
status: {
  type: String,
  enum: ["pending", "approved", "rejected"],
  default: "pending"
}
})

export default mongoose.model.resdata||mongoose.model("resdata",resSchema)