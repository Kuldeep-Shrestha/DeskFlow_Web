import jwt from "jsonwebtoken";

export const COOKIE_NAME = "token";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const baseOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

export function getCookieOptions(remember = false) {
  if (remember) {
    return {
      ...baseOptions,
      maxAge: THIRTY_DAYS_MS,
    };
  }
  return { ...baseOptions };
}

export const clearCookieOptions = baseOptions;

export function signToken(userId, remember = false) {
  const expiresIn = remember
    ? process.env.JWT_REMEMBER_EXPIRES_IN || "30d"
    : process.env.JWT_EXPIRES_IN || "1d";

  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}