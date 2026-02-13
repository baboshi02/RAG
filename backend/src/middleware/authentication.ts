import { jwtVerify } from "jose";
import { Request, Response, NextFunction } from "express";
import { getSecretKey } from "../config";
import { userModel } from "../models/user";

const authenticationMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.status(400).json({ message: "No authentication header found" });
      return;
    }
    if (!authHeader.startsWith("Bearer ")) {
      res.status(400).json({
        message: "Wrong authentication header format (Bearer payload)",
      });
      return;
    }
    try {
      const authentication = authHeader.split(" ")[1];
      const secret = await getSecretKey();
      const { payload } = await jwtVerify(authentication, secret);
      const userId = payload.user;
      if (!(await userModel.exists({ _id: userId }))) {
        throw new Error();
      }
      (req as any).userId = userId;
      next();
    } catch {
      res.status(400).json({ message: "Autherization failed" });
    }
  }
};

export default authenticationMiddleware;
