import db from "../lib/db";
import { jsonResponse } from "../lib/http";

export async function categoriesHandler(req: Request): Promise<Response> {
  try {
    const url = new URL(req.url);
    if (url.pathname === "/api/categories" && req.method === "GET") {
      const rows = (await db`SELECT id, name, description FROM categories ORDER BY id ASC`) as any[];
      return jsonResponse({ categories: rows ?? [] });
    }
    return jsonResponse({ error: "Not found" }, 404);
  } catch (err) {
    console.error("Categories handler error", err);
    return jsonResponse({ error: "Server error" }, 500);
  }
}

export default categoriesHandler;
