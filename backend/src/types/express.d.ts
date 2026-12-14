declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        role: "USER" | "ADMIN";
      };
    }

    interface Locals {
      validated: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
    }
  }
}

export {};
