import { Router } from "express";
import { userModel } from "../models/user";
import { EncryptJWT } from "jose";
import secret from "../config";

const router = Router();

router.post("/singin", async (req, res) => {
  const { email, password, username } = req.body;
  if (!email || !password || !username) {
    return res.status(400).json("Please provide email and password");
  }
  if (
    (await userModel.exists({ email })) ||
    (await userModel.exists({ username }))
  ) {
    return res.status(400).json("Email already exists");
  }
  const user = await userModel.create({ email, username, password });
  const jwt = new EncryptJWT({ user: user._id }).encrypt(secret);
  return res.status(200).json(jwt);
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Send Email and password" });
  const user = await userModel.findOne({ email, password });
  if (!user) {
    return res.status(400).json({ message: "No user found " });
  }
  const jwt = new EncryptJWT({ user: user._id }).encrypt(secret);
  return res.status(200).json(jwt);
});

export default router;
