import dotenv from "dotenv";
import {connectDB} from "./db/index.ts"
import {app} from './app.ts'
dotenv.config({
  path: "./.env",
});

connectDB()
  .then(() => {
    app.on("error", (error) => {
      console.log("Error in connecting to DB", error);
      process.exit(1);
    });
    app.listen(process.env.PORT || 8000, () => {
      console.log(`Server is running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error in connecting to DB", err);
  });
