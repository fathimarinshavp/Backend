


import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    role: {
        type: String,
        enum: ['admin', 'vendor', 'customer'],
        default: 'customer'
    },
    phone:{
        type:String,
        default:""
    },
    address:{
        type:"String",
        default:""
    }
});

const User = mongoose.model('User', userSchema);
export default User;


