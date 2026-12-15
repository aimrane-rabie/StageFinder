import jwt from "jsonwebtoken";
import { getConfig } from "../config/env.js";

export const createToken = (user) => {
  const config = getConfig();

  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    config.jwtSecret,
    {
      expiresIn: config.jwtExpiresIn,
      issuer: config.jwtIssuer,
      audience: config.jwtAudience,
    },
  );
};
