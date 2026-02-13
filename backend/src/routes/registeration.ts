import { Router } from "express";
import { userModel } from "../models/user";
import { EncryptJWT, SignJWT } from "jose";
import { getSecretKey } from "../config";

const router = Router();
const encrypt = async (userId: string) => {
  const secret = await getSecretKey();
  const jwt = new SignJWT({ user: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .sign(secret);
  return jwt;
};

router.post("/signin", async (req, res) => {
  if (!req.body) {
    return res.status(400).json({ message: "No body provided" });
  }
  if (!req.body.email || !req.body.password || !req.body.username) {
    return res.status(400).json("Please provide email and password");
  }
  const { email, password, username } = req.body;
  if (
    (await userModel.exists({ email })) ||
    (await userModel.exists({ username }))
  ) {
    return res.status(400).json("Email already exists");
  }
  const user = await userModel.create({ email, username, password });
  const jwt = await encrypt(user.id);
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
  const jwt = await encrypt(user.id);
  return res.status(200).json(jwt);
});

export default router;
