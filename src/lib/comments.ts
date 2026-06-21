import db from "./db";

/**
 * Comment record returned from the database.
 */
export type CommentRecord = {
  id: number;
  post_id: number;
  user_id?: number | null;
  content: string;
  is_removed: number;
  removed_at?: string | null;
  created_at: string;
};
/**
 * Create a new comment on a post. `user_id` may be null for anonymous comments.
 */
export async function createComment(post_id: number, user_id: number | null, content: string) {
  await db`INSERT INTO comments (post_id, user_id, content) VALUES (${post_id}, ${user_id}, ${content})`;
  const rows = (await db`SELECT id, post_id, user_id, content, is_removed, removed_at, created_at FROM comments WHERE post_id=${post_id} ORDER BY created_at DESC LIMIT 1`) as any[];
  return rows?.[0] ?? null;
}

/**
 * Return non-removed comments for a given post, ordered by creation time.
 */
export async function getCommentsByPostId(post_id: number) {
  const rows = (await db`SELECT id, post_id, user_id, content, is_removed, removed_at, created_at FROM comments WHERE post_id=${post_id} AND is_removed=0 ORDER BY created_at ASC`) as any[];
  return rows ?? [];
}

/**
 * Fetch a single comment by id.
 */
export async function getCommentById(id: number) {
  const rows = (await db`SELECT id, post_id, user_id, content, is_removed, removed_at, created_at FROM comments WHERE id=${id} LIMIT 1`) as any[];
  return rows?.[0] ?? null;
}

/**
 * Soft-delete (mark removed) a comment.
 */
export async function removeComment(id: number): Promise<boolean> {
  await db`UPDATE comments SET is_removed=1, removed_at=CURRENT_TIMESTAMP WHERE id=${id}`;
  return true;
}

export default { createComment, getCommentsByPostId, getCommentById, removeComment };
