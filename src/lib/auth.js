// TODO: Students must implement authentication and role-based access control here.
// Remove this stub and implement JWT verification and role checking as required in the exam.

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "secretkey";

/* Verify JWT token */
export function verifyToken(request) {
  const authHeader = request.headers.get("authorization");

  if (!authHeader) {
    return null;
  }

  const token = authHeader.replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (err) {
    return null;
  }
}

/* Ensure user is authenticated */
export function requireAuth(request) {
  const user = verifyToken(request);

  if (!user) {
    return {
      error: "Unauthorized",
      status: 401
    };
  }

  return user;
}

/* Ensure ADMIN role */
export function requireAdmin(request) {
  const user = verifyToken(request);

  if (!user) {
    return {
      error: "Unauthorized",
      status: 401
    };
  }

  if (user.role !== "ADMIN") {
    return {
      error: "Forbidden",
      status: 403
    };
  }

  return user;
}