import mongoose, { model } from "mongoose";
const cartShema= new mongoose.Schema({
    userId:{type:String},
    foodId:{type:String},
    quantity:{type:Number}

})
export default mongoose.model.cartdata||mongoose.model('cartdata',cartShema)