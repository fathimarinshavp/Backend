import { Router } from 'express'
import { register, addorderdata, addfoodata, getfood, fooddelete,
     login, restaurantadd, restaurantget, singlerestaurant, 
     updatefood, getfoodbyrestaurant, rstrntdatadelete,addtocart,
     getcart,decreasecart,removefromcart,increasecart,vendorRequest,
     getVendorRequests,approveVendor, rejectVendor,restaurantReq,
     getrestaurantreq,approveres,rejectres,getRestaurantOrders,
     createOrder,getVendorOrders,userOrderData,updateOrderStatus,
     myRestaurant,Menu,getuserprofile,updateprofile,vendorDashboard,
     createStripeCheckoutSession, confirmStripePayment} from './reqhndler.js'

// import { auth } from './middle/auth.js'
import { auth } from './middle/auth.js'
import { admin} from './middle/admin.js'
import { vendor } from './middle/vendor.js'
const router = Router()

router.route('/register').post(register)
router.route('/login').post(login)

router.post('/restaurantadd', auth,vendor , restaurantadd)
router.route('/restaurantget').get(restaurantget)
router.get('/getfoodbyrestaurant/:restaurantId', getfoodbyrestaurant)
router.delete('/rstrntdatadelete/:id',auth,admin,rstrntdatadelete)
router.get('/singlerestaurant/:id', singlerestaurant)

router.post('/addfoodata', auth, vendor, addfoodata)
router.route('/getfood').get(getfood)
router.put('/updatefood/:id' ,auth,updatefood)
router.delete('/fooddelete/:id',auth,fooddelete)



router.get('/getcart',auth, getcart)
router.post('/addtocart',auth, addtocart)
router.post('/increasecart',auth, increasecart)
router.post('/decreasecart',auth, decreasecart)
router.post('/removefromcart',auth, removefromcart)
router.post('/addorderdata', auth, addorderdata)
router.post('/addorderdata', auth, addorderdata)
router.post("/createOrder", auth, createOrder);
router.post("/stripe/create-checkout-session", auth, createStripeCheckoutSession);
router.post("/stripe/confirm-payment", auth, confirmStripePayment);
router.get("/vendor/orders", auth, vendor, getVendorOrders);
router.get("/userOrderData", auth,  userOrderData);
router.get('/getuserprofile',auth, getuserprofile)
router.put('/updateprofile',auth, updateprofile)
// Add this near your other vendor routes
router.put("/vendor/order/:id/status", auth, vendor, updateOrderStatus);
router.get("/myRestaurant",auth,vendor, myRestaurant);
router.get("/Menu",auth,vendor, Menu);
// router.put('/admin/approve/:id', auth, admin, approveRestaurant)
router.get("/vendordashboard",auth,vendor, vendorDashboard)
router.post("/vendor/request", auth, vendorRequest);
router.get("/admin/vendorrequests", auth, admin, getVendorRequests);
router.put("/admin/vendorapprove/:id", auth, admin, approveVendor);
router.put("/admin/vendor/reject/:id", auth, admin, rejectVendor);


router.post("/restaurantReq", auth,vendor, restaurantReq);
router.get("/getrestaurantreq", auth,admin, getrestaurantreq);
router.put("/approveres/:id", auth, admin, approveres);
router.put("/rejectres/:id", auth, admin, rejectres);




export default router





























