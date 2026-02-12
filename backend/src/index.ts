import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import mainRouter from "./routes/main";
import registerationRouter from "./routes/registeration";
import authenticationMiddleware from "./middleware/authentication";

const app = express();
dotenv.config();
const PORT = process.env.PORT;
const MONGODB_URL = process.env.MONGODB_URL;
mongoose
  .connect(MONGODB_URL!)
  .then(() => console.log("Connecting to database successfully"))
  .catch((e) => console.error(e));

app.use("/rag", authenticationMiddleware, mainRouter);
app.use("/", registerationRouter);

app.listen(PORT, () => console.log("Listening on port ", PORT, "...."));
