import mongoose from "mongoose";
const foodSchema = new mongoose.Schema({
name:{type:String},
price:{type:Number},
image:{type:String},
category:{type:String},

restaurantId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"resdata"
}
})
export default mongoose.model.foodata||mongoose.model('foodata',foodSchema)