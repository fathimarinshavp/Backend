
import bcrypt from 'bcrypt'
import userSchema from './model/user.js'
import orderSchema from './model/order.js'
import foodSchema from './model/food.js'
import resSchema from './model/restrnts.js'
import cartShema from './model/cart.js'
import jwt from "jsonwebtoken";
import User from './model/user.js'; // adjust path
import VendorRequest from "./model/vendorreq.js";
 import restaurantrequest from "./model/restaurantreq.js"
import Stripe from 'stripe'

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

//REGISTER
export async function register(req, res) {
    const { name, email, password } = req.body
    if (!(name && email && password)) {
        return res.status(400).send({ msg: "invalid input" })
    }
    else {
        const hashedpassword = await bcrypt.hash(password, 10)
        await userSchema.create({
            name,
            email,
            password: hashedpassword,
            role: "customer"
        }).then(() => {
            res.status(200).send({ msg: "succes" })
        }).catch(() => {
            res.status(500).send({ msg: "error" })
        })
    }
}


//LOGIN


export async function login(req, res) {
    try {
        // console.log("LOGIN BODY:", req.body);

        const { email, password } = req.body;

        const foundUser = await User.findOne({ email });

        console.log("FOUND USER:", foundUser);

        if (!foundUser) {
            return res.status(404).send({ msg: "user not found" });
        }

        const match = await bcrypt.compare(password, foundUser.password);

        if (!match) {
            return res.status(401).send({ msg: "incorrect password" });
        }
// console.log("FULL USER:", foundUser);
// console.log("ROLE FROM DB:", foundUser?.role);
        const userRole = foundUser.role || "customer";

        const token = jwt.sign(
            { id: foundUser._id, role: userRole },
            process.env.JWT_KEY,
            { expiresIn: "24h" }
        );

        return res.status(200).send({
            msg: "login success",
            token,
            role: userRole
        });
  

    } catch (error) {
        console.log(error);
        return res.status(500).send({ msg: "server error" });
    }
}

// RESTAURANT ADD
// export async function restaurantadd(req, res) {
//     console.log("USER:", req.user)
//     try {
//         const { name, description, image, location, cuisinetype, rating } = req.body;

//         if (!name || !description || !image || !location || !cuisinetype || !rating) {
//             return res.status(400).send({ msg: "Missing required fields" });
//         }
// if (restaurant.status !== "approved") {
//   return res.status(403).send({ msg: "restaurant not approved yet" });
// }


// if (restaurant.ownerid.toString() !== req.user.id) {
//   return res.status(403).send({ msg: "not your restaurant" });
// }
//         const newRestaurant = await resSchema.create({
//             name,
//             description,
//             image,
//             location,
//             cuisinetype,
//             rating,
//             ownerid:req.user.id,
//             status:"pending"
//         });

//         return res.status(200).send({
//             msg: "success",
//             data: newRestaurant
//         });

//     } catch (error) {
//         return res.status(500).send({
//             msg: "server error",
           
//         });
//     }
// }

export async function restaurantadd(req, res) {
  try {
    console.log("USER:", req.user);

    const { name, description, image, location, cuisinetype, rating } = req.body;

    
    if (!name || !description || !image || !location || !cuisinetype || !rating) {
      return res.status(400).send({ msg: "Missing required fields" });
    }


    const newRestaurant = await resSchema.create({
      name,
      description,
      image,
      location,
      cuisinetype,
      rating,
      ownerid: req.user.id,  
      status: "pending"
    });

    return res.status(200).send({
      msg: "restaurant request created",
      data: newRestaurant
    });

  } catch (error) {
    console.log(error);
    return res.status(500).send({
      msg: "server error"
    });
  }
}



//REST GET
// export async function restaurantget(req, res) {
//     const data = await resSchema.find({status:"approved"})
//     return res.status(200).send(data)
// }
// export async function restaurantget(req, res) {
//   const data = await resSchema.find();
//   return res.status(200).send(data);
// }
export async function restaurantget(req, res) {
  try {
    const data = await resSchema.find({ status: "approved" });
    return res.status(200).send(data);
  } catch (error) {
    return res.status(500).send({ msg: "error" });
  }
}
//SINGLE RES

export async function singlerestaurant(req, res) {
    try {
        const { id } = req.params;

        const data = await resSchema.findById(id);

        if (!data) {
            return res.status(404).send({ msg: "Restaurant not found" });
        }

        return res.status(200).send(data);

    } catch (error) {
        return res.status(500).send({ msg: "error" });
    }
}


export async function getfoodbyrestaurant(req, res) {
    try {
        const { restaurantId } = req.params;

        const data = await foodSchema.find({ restaurantId });

        return res.status(200).send(data);

    } catch (error) {
        return res.status(500).send({ msg: "error" });
    }
}


//DELETE RESDATA

export async function rstrntdatadelete(req, res) {
    const { id } = req.params
    await resSchema.deleteOne({ _id: id }).then((data) => {
        res.status(200).send(data)
    }).catch((error) => {
        res.status(500).send({msg:"error"})
    })
}


//FOOD DATA

// export async function addfoodata(req, res) {

//     console.log("BODY:", req.body);
//     console.log("USER:", req.user);
//     const { name, price, image, category, restaurantId } = req.body
//     if (!(name && price && image && category && restaurantId)) 
//        return res.status(500).send({ msg: "invalid input" })
//     try {
//         const restaurant= await resSchema.findById(restaurantId)
//         if(!restaurant){
//             return res.status(404).send({msg:"restaurant not found"})
//         }
//        if(restaurant.status!=="approved"){
//         return res.status(403).send({msg:"restaurant not approved yet"})
//        }
//        await foodSchema.create({
//          name,
//             price,
//             image,
//             category,
//             restaurantId
//        })
//        return res.status(200).send({msg:"succes"})
//     } catch (error) {
//         return res.status(500).send({msg:"error"})
//     }
      
// }


export async function addfoodata(req, res) {
  try {
    const vendorId = req.user.id;

    const restaurant = await resSchema.findOne({
      ownerid: vendorId,
      status: "approved"
    });

    if (!restaurant) {
      return res.status(404).send({ msg: "No approved restaurant found" });
    }

    const { name, price, image, category } = req.body;

    await foodSchema.create({
      name,
      price,
      image,
      category,
      restaurantId: restaurant._id,
      vendorId
    });

    return res.status(200).send({ msg: "success" });

  } catch (error) {
    console.log(error);
    return res.status(500).send({ msg: "error" });
  }
}
//GET FOOD
export async function getfood(req, res) {
    const data = await foodSchema.find()
    return res.status(200).send(data)

}

//DELETE FOOD
// export async function fooddelete(req, res) {
//     const { id } = req.params
//    try {
//     const food= await foodSchema.findById(id)
//     if(!food){
//         return res.status(404).send({msg:"food not found"})
//     }
//     const restaurant= await resSchema.findById(food.restaurantId)
//     if(restaurant.ownerid !== req.user.id){
//         return res.status(403).send({msg:"not your restaurant food"})
//     }
//     await foodSchema.deleteOne({_id:id})
//     return res.status(200).send({msg:"deleted"})
//    } catch (error) {
//     return res.status(500).send({msg:"error"})
//    }
// }


// export async function updatefood(req, res) {
//     const { id, name, price, image, category } = req.body

//     try {
//         const food = await foodSchema.findById(id)
//         if (!food) {
//             return res.status(404).send({ msg: "food not found" })
//         }

//         const restaurant = await resSchema.findById(food.restaurantId)

//         if (restaurant.ownerid.toString() !== req.user.id) {
//             return res.status(403).send({ msg: "not your food" })
//         }

//         await foodSchema.updateOne(
//             { _id: id },
//             { $set: { name, price, image, category } }
//         )

//         return res.status(200).send({ msg: "updated" })

//     } catch (error) {
//         return res.status(500).send({ msg: "error" })
//     }
// }

export const updatefood = async (req, res) => {

  try {

    const id = req.params.id;

    const updated = await foodSchema.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    );

    res.status(200).json(updated);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      msg: "Update failed"
    });

  }
};
export const fooddelete = async (req, res) => {

  try {

    const id = req.params.id;

    await foodSchema.findByIdAndDelete(id);

    res.status(200).json({
      msg: "Food deleted"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      msg: "Delete failed"
    });

  }
};


export async function addtocart(req, res) {
    try {
        const { foodId } = req.body;
        const userId = req.user.id;

      
        const food = await foodSchema.findById(foodId);

        if (!food) {
            return res.status(404).send({ msg: "Food not found" });
        }

        let item = await cartShema.findOne({ userId, foodId });

        if (item) {
            item.quantity += 1;
            await item.save();

            return res.status(200).send({
                msg: "quantity increased",
                data: item
            });
        }

       
        item = await cartShema.create({
            userId,
            foodId,
            restaurantId: food.restaurantId,   
            name: food.name,
            price: food.price,
            image: food.image,
            quantity: 1
        });

        return res.status(200).send({
            msg: "item added",
            data: item
        });

    } catch (error) {
        return res.status(500).send({ msg: "error" });
    }
}
// export const createOrder = async (req, res) => {
//   try {
//     const userId = req.user.id;

//     const { name, phone, address, paymentMethod } = req.body;

//     const cartItems = await cartShema.find({ userId });

//     if (!cartItems.length) {
//       return res.status(400).json({ message: "Cart is empty" });
//     }

//     let totalAmount = 0;

//     const finalItems = [];

//     for (let item of cartItems) {

//      
//       const food = await foodSchema.findById(item.foodId);

//       if (!food) continue;

//       const itemTotal = food.price * item.quantity;

//       totalAmount += itemTotal;

//       finalItems.push({
//         foodId: food._id,
//         name: food.name,       
//         price: food.price,     
//         quantity: item.quantity
//       });
//     }

//     const order = await orderSchema.create({
//       userId,
//       restaurantId,
//       items: finalItems,
//       totalAmount, 

//       address,
//       paymentMethod,
//       paymentStatus: "Pending",
//       orderStatus: "Placed"
//     });

//     await cartShema.deleteMany({ userId });

//     return res.status(200).json({
//       message: "Order placed",
//       order
//     });

//   } catch (error) {
//     console.log("ORDER ERROR:", error);
//     return res.status(500).json({ message: error.message });
//   }
// };


export const createOrder = async (req, res) => {
  try {

    const userId = req.user.id;

    const { address, paymentMethod } = req.body;

    // GET USER CART
    const cartItems = await cartShema.find({ userId });

    if (!cartItems.length) {
      return res.status(400).json({
        message: "Cart is empty"
      });
    }

    let totalAmount = 0;

    let restaurantId = null; 

    const finalItems = [];

    // LOOP CART ITEMS
    for (let item of cartItems) {

      const food = await foodSchema.findById(item.foodId);

      if (!food) continue;

      // SAVE RESTAURANT ID
      restaurantId = food.restaurantId;

      const itemTotal = food.price * item.quantity;

      totalAmount += itemTotal;

      finalItems.push({
        foodId: food._id,
        name: food.name,
        price: food.price,
        quantity: item.quantity
      });
    }

    // CREATE ORDER
    const order = await orderSchema.create({

      userId,

      restaurantId,

      items: finalItems,

      totalAmount,

      address,

      paymentMethod,

      paymentStatus: "Pending",

      orderStatus: "Placed"
    });

    // CLEAR CART
    await cartShema.deleteMany({ userId });

    return res.status(200).json({
      message: "Order placed successfully",
      order
    });

  } catch (error) {

    console.log("ORDER ERROR:", error);

    return res.status(500).json({
      message: "Server Error"
    });
  }
};
export const getVendorOrders = async (req, res) => {
  try {

    const vendorId = req.user.id;

    // find restaurant of this vendor
    const restaurant = await resSchema.findOne({
      ownerid: vendorId
    });

    if (!restaurant) {
      return res.status(404).json({ msg: "No restaurant found" });
    }

    const orders = await orderSchema.find({
      restaurantId: restaurant._id
    });

    return res.status(200).json(orders);

  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: "error" });
  }
};
export async function getcart(req, res) {
    try {

        // 1. Get cart items of this user
        const cartItems = await cartShema.find({ userId: req.user.id });

        // 2. Create empty array for final result
        const result = [];

        // 3. Loop each cart item one by one
        for (let i = 0; i < cartItems.length; i++) {

            const cartItem = cartItems[i];

            // 4. Find food details for this cart item
            const food = await foodSchema.findById(cartItem.foodId);
            if(!food) continue
            const restaurant= await resSchema.findById(food.restaurantId)
            // 5. Create simple object
            const itemData = {
                foodId: cartItem.foodId,
                 restaurantId: food.restaurantId,   
                image:food.image,
                name: food.name,
                category:food.category,
                price: food.price,
                quantity: cartItem.quantity,
                total: food.price * cartItem.quantity,
                 
                resimage:restaurant.image,
                 restaurantname:restaurant.name,
                location:restaurant.location
            };

           
            result.push(itemData);
        }

       
        return res.status(200).send(result);

    } catch (error) {
        return res.status(500).send({ msg: "error" });
    }
}




export async function removefromcart(req, res) {
    try {

        const { foodId } = req.body;

       
        await cartShema.deleteOne({
            userId: req.user.id,
            foodId: foodId
        });

        return res.status(200).send({ msg: "item removed" });

    } catch (error) {
        return res.status(500).send({ msg: "error" });
    }
}


export async function decreasecart(req, res) {
    try {

        const { foodId } = req.body;

        const item = await cartShema.findOne({
            userId: req.user.id,
            foodId: foodId
        });

        if (!item) {
            return res.status(404).send({ msg: "item not found" });
        }

   
        if (item.quantity === 1) {
            await cartShema.deleteOne({
                userId: req.user.id,
                foodId: foodId
            });
        } else {
        
            item.quantity = item.quantity - 1;
            await item.save();
        }

        return res.status(200).send({ msg: "updated cart" });

    } catch (error) {
        return res.status(500).send({ msg: "error" });
    }
}




export async function increasecart(req, res) {
  try {
    const { foodId } = req.body;
    const userId = req.user.id;

    const item = await cartShema.findOne({ userId, foodId });

    if (!item) {
      return res.status(404).send({ msg: "item not found" });
    }

    item.quantity += 1;
    await item.save();

    return res.status(200).send({
      msg: "cart item increased",
      data: item
    });

  } catch (error) {
    return res.status(500).send({ msg: "error" });
  }
}





// export async function approveRestaurant(req, res) {
//     const { id } = req.params
//     const { status } = req.body  

//     if (!id) {
//         return res.status(400).send({ msg: "restaurant id required" })
//     }

//     if (!status) {
//         return res.status(400).send({ msg: "status required" })
//     }

//     if (status !== "approved" && status !== "rejected") {
//         return res.status(400).send({ msg: "invalid status" })
//     }

//     try {
//         await resSchema.updateOne(
//             { _id: id },
//             { $set: { status: status } }
//         ).then(() => {
//             return res.status(200).send({ 
//                 msg: `restaurant ${status}` 
//             })
//         }).catch(() => {
//             return res.status(500).send({ msg: "error updating restaurant" })
//         })

//     } catch (error) {
//         return res.status(500).send({ msg: "server error" })
//     }
// }


// export async function orderdata(req, res) {
//   try {
//     const { items, totalprice } = req.body;

//     await orderSchema.create({
//       userid: req.user.id,
//       items,
//       totalprice,
//       status: "pending"
//     });

//     res.status(200).send({ msg: "success" });

//   } catch (error) {
//     res.status(500).send({ msg: "error" });
//   }
// }





// export async function getRestaurantsByCategory(req,res){
//   const {category} = req.params;

//   const foods = await foodSchema.find({ category });

//   const ids = [...new Set(foods.map(f => f.restaurantId))];

//   const restaurants = await resSchema.find({
//     _id: { $in: ids }
//   });

//   res.status(200).send(restaurants);
// }
//ORDER DATA
// export async function addorderdata(req, res) {
//     const { items, totalprice } = req.body
//     if (!(items && totalprice)) {
//         res.status(500).send({ msg: "invalid input" })
//     } else {
//         await orderSchema.create({
//             userid: req.user.id,
//             items,
//             totalprice,
//             status: "pending"
//         }).then(() => {
//             res.status(200).send({ msg: "succes" })
//         }).catch(() => {
//             res.status(500).send({ msg: "error" })
//         })
//     }
// }


export const addorderdata = async (req, res) => {

    try {

        const { items, totalprice, address, paymentMethod } = req.body;

        if (!items || !address) {
            return res.status(400).json({ msg: "Invalid data" });
        }

        const order = await orderSchema.create({
            userid: req.user.id,
            restaurantId: items[0].restaurantId, 
            items,
            totalprice,
            address,
            paymentMethod,
            status: "pending"
        });

        res.status(201).json({
            msg: "Order placed",
            order
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ msg: "Server error" });
    }
};
export const getRestaurantOrders = async (req, res) => {

    try {

        const restaurantId = req.user.restaurantId;

        const orders = await orderSchema.find({
            restaurantId: restaurantId
        });

        res.json(orders);

    } catch (error) {
        console.log(error);
        res.status(500).json({ msg: "Error" });
    }
};



export const vendorRequest = async (req, res) => {
    try {
        const userId = req.user.id;

      
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).send({ msg: "User not found" });
        }

        const existing = await VendorRequest.findOne({ userId });

        if (existing) {
            return res.send({ msg: "Request already sent" });
        }

  
        const request = await VendorRequest.create({
            userId
        });

        res.send({
            msg: "Vendor request sent successfully",
            request
        });

    } catch (err) {
        console.log(err);
        res.status(500).send({ msg: "Server error" });
    }
};


// export const getVendorRequests = async (req, res) => {
//     try {
//         const requests = await VendorRequest.find({ status: "pending" })
//             .populate("userId");

//         res.send(requests);

//     } catch (err) {
//         console.log(err);
//         res.status(500).send({ msg: "Server error" });
//     }
// };
export const getVendorRequests = async (req, res) => {
  try {
    const requests = await VendorRequest.find().populate("userId");

    console.log(requests); 

    res.status(200).send(requests);
  } catch (err) {
    console.log(err);
    res.status(500).send({ msg: "error" });
  }
};

export const approveVendor = async (req, res) => {
    try {
        const requestId = req.params.id;

        // find request
        const request = await VendorRequest.findById(requestId);

        if (!request) {
            return res.status(404).send({ msg: "Request not found" });
        }

        // update user role to vendor
        await User.findByIdAndUpdate(request.userId, {
            role: "vendor"
        });

      
        request.status = "approved";
        await request.save();

        res.send({ msg: "Vendor approved successfully" });

    } catch (err) {
        console.log(err);
        res.status(500).send({ msg: "Server error" });
    }
};



// export const rejectVendor= async(req,res)=>{
// try {
//     const requestId = req.params.id
//     const request= await vendorRequest.findById(requestId)
//     if(!request){
//         return res.status(404).send({msg:"request not found"})
//     }
//     request.status = "rejected"
//     await request.save()
//     res.send({msg:"vendor rejected"})
// } catch (error) {
//     console.log(error);
//     res.status(500).send({msg:"error"})
    
// }
// }



export const rejectVendor = async (req, res) => {
  try {
    const requestId = req.params.id;

    const request = await VendorRequest.findById(requestId);

    if (!request) {
      return res.status(404).send({ msg: "request not found" });
    }

    request.status = "rejected";

    await request.save(); 

    res.send({ msg: "vendor rejected" });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "error" });
  }
};


// export const restaurantReq = async (req,res) => {
//     try {
           
//     const userId = req.user.id
//     const user= await User.findById(userId)

//     if(!user){
//         return res.status(404).send({msg:"user not found"})
//     }

//     const existing = await restaurantrequest.findOne({userId})
//     if(existing){
//         return res.status(403).send({msg:"request already send"})
//     }

//     const request = await restaurantrequest.create({
//         userId,
//         status:"pending"
//     })
//     return res.status(200).send({
//         msg:"request sended succesfully",
//         request
//     })
//     } catch (error) {
//         console.log(error);
//         return res.status(500).send({msg:"error"})
//     }
  
// }


export const getrestaurantreq = async (req,res)=>{
    try {
        const requests = await resSchema.find({ status: "pending" }).populate("ownerid");
        console.log(requests);
        res.status(200).send(requests);
    } catch (error) {
        console.log(error);
        return res.status(500).send({msg:"error"});
    }
}


// export const approveres = async (req,res)=>{
//     try {
//     const requestId = req.params.id
//     const request = await restaurantrequest.findById(requestId)
//     if(!request){
//         return res.status(404).send({msg:"user not foundd"})
//     }
//    await User.findByIdAndUpdate(request.userId,{
//     role:"vendor"
//    })

//    request.status("approved")

//    await request.save()

//    return res.status(200).send({msg:"restaurant req accepted"})

//     } catch (error) {
//         return res.status(500).send({msg:"error"})
//     }
// }
export const approveres = async (req, res) => {
  try {
    const requestId = req.params.id;

    const request = await resSchema.findById(requestId);

    if (!request) {
      return res.status(404).send({ msg: "request not found" });
    }

 
    await User.findByIdAndUpdate(request.ownerid, {
      role: "vendor"
    });

    request.status = "approved";
    await request.save();

    return res.status(200).send({ msg: "restaurant approved" });

  } catch (error) {
    console.log(error);
    return res.status(500).send({ msg: "error" });
  }
};

export const rejectres = async (req,res)=>{
try {
   const requestId = req.params.id;
   const request = await resSchema.findById(requestId);
   if(!request){
    return res.status(404).send({msg:"restaurant not found"});
   }
   request.status = "rejected";
   await request.save();
   return res.status(200).send({msg:"restaurant rejected"});
} catch (error) {
  return res.status(500).send({msg:"error"});
}
}





export const restaurantReq = async (req,res) => {
  try {
    const userId = req.user.id

    const { name, description, image, location, cuisinetype, rating } = req.body;

    const existing = await restaurantrequest.findOne({userId})
    if(existing){
        return res.status(403).send({msg:"request already send"})
    }

    const request = await restaurantrequest.create({
        userId,
        name,
        description,
        image,
        location,
        cuisinetype,
        rating,
        status:"pending"
    })

    return res.status(200).send({
        msg:"request sent successfully",
        request
    })

  } catch (error) {
    console.log(error);
    return res.status(500).send({msg:"error"})
  }
}


// export const userOrderData = async (req, res) => {
//     try {
//         const { userId } = req.body;

//         const orderData = await orderSchema.find({ userId });

//         if (!orderData || orderData.length === 0) {
//             return res.status(404).send({
//                 success: false,
//                 msg: "No orders found"
//             });
//         }

//         return res.status(200).send({
//             success: true,
//             orders: orderData
//         });

//     } catch (error) {
//         console.log(error);

//         return res.status(500).send({
//             success: false,
//             msg: "Server Error"
//         });
//     }
// };


export const userOrderData = async (req, res) => {

    try {

        const userId = req.user.id;

        const orders = await orderSchema
            .find({ userId })
            .populate("restaurantId")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            success: false,
            msg: "Server Error"
        });
    }
};




export const updateOrderStatus = async (req,res)=>{
    try {
        const status = req.body.status;
        const orderId = req.params.id;
        await orderSchema.findByIdAndUpdate(orderId, { orderStatus: status })
        return res.status(200).send({ msg: "order updated successfully" })
    } catch (error) {
        return res.status(500).send({ msg: "somethin went wrong" })
    }
}

export async function myRestaurant(req, res) {
  try {

   
    const vendorId = req.user.id;

  
    const restaurant = await resSchema.findOne({
      ownerid: vendorId
    });

    if (!restaurant) {
      return res.status(404).send({
        msg: "No restaurant found"
      });
    }

    return res.status(200).send(restaurant);

  } catch (error) {

    console.log(error);

    return res.status(500).send({
      msg: "server error"
    });
  }
}

export async function Menu(req,res){
try {
    const vendorId = req.user.id;
    const restaurant= await resSchema.findOne({
         ownerid : vendorId
    })
    if(!restaurant){
        return res.status(404).send({msg:"no restaurant found"})
    }
    const food = await foodSchema.find({
      restaurantId:restaurant._id
    });
    if(!food){
        return res.status(404).send({msg:"not food found"})
    }
    return res.status(200).send(food)
} catch (error) {
    return res.status(500).send({msg:"error"})
}
}


export async function getuserprofile(req,res){
    try {
        const userId = req.user.id;
  const user = await userSchema.findOne({_id:userId})
        res.status(200).send(user)
    } catch (error) {
        res.status(500).send({msg:"error"})
    }
}

export async function updateprofile(req,res){
    try {
        const userId = req.user.id;
    await userSchema.updateOne({_id:userId},{$set:{name:req.body.name,
      phone:req.body.phone,
      address:req.body.address
    }})
    res.status(200).send({msg:"profile updated"})
    } catch (error) {
        return res.status(500).send({msg:"error"})
    }
    

}

export async function vendorDashboard(req, res) {

  try {

    const vendorId = req.user.id;

  
    const restaurant = await resSchema.findOne({
      ownerid: vendorId
    });

    if (!restaurant) {
      return res.status(404).send({
        msg: "restaurant not found"
      });
    }

    const totalFoods = await foodSchema.countDocuments({
      restaurantId: restaurant._id
    });

  
    const orders = await orderSchema.find({
      restaurantId: restaurant._id
    });

    
    const totalOrders = orders.length;

    
    const pendingOrders = orders.filter(
      (item) => item.orderStatus !== "Delivered"
    ).length;

   
    let earnings = 0;

    orders.forEach((item) => {
      earnings += item.totalAmount;
    });

    return res.status(200).send({

      totalFoods,

      totalOrders,

      pendingOrders,

      earnings

    });

  } catch (error) {

    console.log(error);

    return res.status(500).send({
      msg: "server error"
    });

  }
}

export const createStripeCheckoutSession = async (req, res) => {
  try {
    const userId = req.user.id;
    const { address, paymentMethod, origin } = req.body;
    const baseOrigin = origin || "http://localhost:5173";

    const cartItems = await cartShema.find({ userId });
    if (!cartItems.length) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    let totalAmount = 0;
    let restaurantId = null;
    const finalItems = [];

    for (let item of cartItems) {
      const food = await foodSchema.findById(item.foodId);
      if (!food) continue;
      restaurantId = food.restaurantId;
      const itemTotal = food.price * item.quantity;
      totalAmount += itemTotal;

      finalItems.push({
        foodId: food._id,
        name: food.name,
        price: food.price,
        quantity: item.quantity
      });
    }

    const order = await orderSchema.create({
      userId,
      restaurantId,
      items: finalItems,
      totalAmount,
      address,
      paymentMethod: "CARD",
      paymentStatus: "Pending",
      orderStatus: "Placed"
    });

    if (stripe) {
      const lineItems = finalItems.map(item => ({
        price_data: {
          currency: 'inr',
          product_data: {
            name: item.name,
          },
          unit_amount: item.price * 100,
        },
        quantity: item.quantity,
      }));

      if (lineItems.length > 0) {
        lineItems.push({
          price_data: {
            currency: 'inr',
            product_data: {
              name: 'Delivery Fee',
            },
            unit_amount: 40 * 100,
          },
          quantity: 1,
        });
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        client_reference_id: order._id.toString(),
        success_url: `${baseOrigin}/PaymentSuccess?session_id={CHECKOUT_SESSION_ID}&orderId=${order._id}`,
        cancel_url: `${baseOrigin}/Cart`,
      });

      return res.status(200).json({
        message: "Stripe checkout session created",
        url: session.url,
        order
      });
    } else {
      console.warn("WARNING: STRIPE_SECRET_KEY is not defined. Running in Stripe Mock Mode.");
      const mockUrl = `${baseOrigin}/PaymentSuccess?session_id=mock_session_${Date.now()}&orderId=${order._id}`;
      return res.status(200).json({
        message: "Mock Stripe checkout session created (Stripe not configured)",
        url: mockUrl,
        order
      });
    }

  } catch (error) {
    console.error("STRIPE SESSION ERROR:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

export const confirmStripePayment = async (req, res) => {
  try {
    const { session_id, orderId } = req.body;
    const userId = req.user.id;

    if (!orderId) {
      return res.status(400).json({ success: false, message: "Order ID is required" });
    }

    const order = await orderSchema.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (stripe && session_id && !session_id.startsWith('mock_session_')) {
      const session = await stripe.checkout.sessions.retrieve(session_id);
      if (session.payment_status === 'paid') {
        order.paymentStatus = 'Paid';
        await order.save();

        await cartShema.deleteMany({ userId });

        return res.status(200).json({
          success: true,
          message: "Payment confirmed and order completed",
          order
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Payment not completed yet"
        });
      }
    } else {
      order.paymentStatus = 'Paid';
      await order.save();

      await cartShema.deleteMany({ userId });

      return res.status(200).json({
        success: true,
        message: "Payment confirmed (Mock Mode)",
        order
      });
    }

  } catch (error) {
    console.error("CONFIRM PAYMENT ERROR:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};