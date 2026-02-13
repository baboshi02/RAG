import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import mainRouter from "./routes/main";
import registerationRouter from "./routes/registeration";
import authenticationMiddleware from "./middleware/authentication";
//TODO: Centralize error handling logic
//TODO: Move all enviroment variables to one config file
//TODO: Limit the amount of fields sent by the api

const app = express();
app.use(express.json());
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
