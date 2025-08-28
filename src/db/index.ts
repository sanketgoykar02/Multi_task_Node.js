import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

// create function to connect the db 
export const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URI}/${DB_NAME}`
    );
    console.log(
      "MONGODO connection successfully ",
      connectionInstance.connection.host
    );
  } catch (error) {
    console.log("MONGODO connection error ", error);
    process.exit(1);
  }
};
