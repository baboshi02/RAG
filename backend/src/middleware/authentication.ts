import { jwtVerify } from "jose";
import { Request, Response, NextFunction } from "express";
import secret from "../config";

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
      const { payload } = await jwtVerify(authentication, secret);
      (req as any).user = payload.user;
      next();
    } catch {
      res.status(400).json({ message: "Authentication failed" });
    }
  }
};

export default authenticationMiddleware;
