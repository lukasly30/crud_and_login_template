import db from "./db";

export const defaultCategories = [
  "Food",
  "Services",
  "Vehicle",
  "Electronics",
  "Real Estate",
  "Jobs",
  "Furniture",
  "Clothing",
  "Entertainment",
  "Other",
];

export async function ensureCategories() {
  for (const name of defaultCategories) {
    try {
      // Insert the default categories if they do not already exist.
      await db`INSERT OR IGNORE INTO categories (name, description) VALUES (${name}, ${null})`;
    } catch (e) {
      // ignore
    }
  }
  const rows = (await db`SELECT id, name FROM categories ORDER BY id ASC`) as any[];
  return rows ?? [];
}

export default ensureCategories;
