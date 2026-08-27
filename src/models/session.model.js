import mongoose from "mongoose";


const sessionSchema = new mongoose.Schema({
     user:{
        type:mongoose.Types.ObjectId,
        ref:"user",
        required:[true,"User is required"]
     },
     refershToken:{
        type:String,
        required:[true,"Refresh token is required"]
     },
     ip:{
        type:String,
        required:[true,"IP is required"]
     },
     userAgent:{
        type:String,
        required:[true,"User agent is required"]
     },
   
     revoke:{
        type:Boolean,
        default:false
     },
     
},{timestamps:true});

const sessionModel = mongoose.model("session",sessionSchema);
export default sessionModel