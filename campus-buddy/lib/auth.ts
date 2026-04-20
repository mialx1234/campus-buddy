import jwt from "jsonwebtoken";

export type AuthUser = {
  id: string;
  username: string;
  email: string;
  role: string;
};

export function getUserFromRequest(request: Request): AuthUser | null {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.split(" ")[1];

    if (!token || !process.env.JWT_SECRET) {
      return null;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as AuthUser;

    return decoded;
  } catch {
    return null;
  }
}