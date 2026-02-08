import jwt from "jsonwebtoken"

export const generateRefreshToken = (id) => {
  return jwt.sign(
    { id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" }
  );
};
