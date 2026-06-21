import React, { useEffect, useState } from "react";
import { apiFetch } from "../lib/clientAuth";

export default function Comments({ postId, currentUserId, postOwnerId }: { postId: number; currentUserId?: number | null; postOwnerId?: number | null }) {
  const [comments, setComments] = useState<any[]>([]);
  const [content, setContent] = useState("");

  async function load() {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`);
      if (res.ok) {
        const d = await res.json();
        setComments(d.comments ?? []);
      }
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    load();
  }, [postId]);

  async function submit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!content) return;
    try {
      const res = await apiFetch(`/api/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify({ content }) });
      if (res.ok) {
        setContent("");
        await load();
      } else {
        alert(res.data?.error || 'Comment failed');
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function remove(commentId: number) {
    if (!confirm('Delete comment?')) return;
    try {
      const res = await apiFetch(`/api/comments/${commentId}`, { method: 'DELETE' });
      if (res.ok) await load();
      else alert(res.data?.error || 'Delete failed');
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="mt-3">
      <div className="text-sm font-medium">Comments</div>
      <div className="mt-2 grid gap-2">
        {comments.map((c) => (
          <div key={c.id} className="p-2 border rounded">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm">{c.content}</div>
                <div className="text-xs text-muted-foreground">{c.created_at}{c.user_id ? ` — user ${c.user_id}` : ''}</div>
              </div>
              <div>
                {currentUserId && postOwnerId && currentUserId === postOwnerId && (
                  <button onClick={() => remove(c.id)} className="px-2 py-1 border rounded text-sm text-red-600">Delete</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={submit} className="mt-2 flex gap-2">
        <input value={content} onChange={(e) => setContent(e.target.value)} placeholder="Add a comment" className="flex-1 border p-2" />
        <button className="px-3 py-1 rounded bg-primary text-white">Post</button>
      </form>
    </div>
  );
}
