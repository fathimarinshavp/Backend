import mongoose from "mongoose";

const restaurantreqShema =  new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    status:{
        type:String,
        default:"pending"
    }
})
const restaurantreq=mongoose.model("restaurantreq",restaurantreqShema)
export default restaurantreq