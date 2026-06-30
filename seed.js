import mongoose from "mongoose";
import User from "./model/user.js";
import bcrypt from "bcryptjs";

await mongoose.connect("mongodb://127.0.0.1:27017/RESDATAS");

await User.deleteMany({});

const adminPassword = await bcrypt.hash("admin", 10);
const vendorPassword = await bcrypt.hash("vendor", 10);

await User.create([
    {
        name: "Admin",
        email: "admin@gmail.com",
        password: adminPassword,
        role: "admin"
    },
    {
        name: "Vendor",
        email: "vendor@gmail.com",
        password: vendorPassword,
        role: "vendor"
    }
]);

console.log("Users created successfully");
process.exit();