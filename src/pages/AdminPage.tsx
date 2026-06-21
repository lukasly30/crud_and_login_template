import React, { useEffect, useState } from "react";
import { apiFetch } from "../lib/clientAuth";

export function AdminPage({ user, onLogout }: { user: any; onLogout?: () => void }) {
  if (!user?.is_admin) {
    return (
      <div className="max-w-md mx-auto p-4">
        <h2 className="text-2xl font-semibold">Admin Area</h2>
        <p className="text-destructive">Not authorized. Admins only.</p>
      </div>
    );
  }

  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  async function load() {
    try {
      const p = await apiFetch('/api/admin/posts');
      if (p.ok) setPosts(p.data.posts ?? []);
      const c = await fetch('/api/categories');
      if (c.ok) {
        const cd = await c.json();
        setCategories(cd.categories ?? []);
      }
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function deletePost(id: number) {
    if (!confirm('Delete this post?')) return;
    const res = await apiFetch(`/api/posts/${id}`, { method: 'DELETE' });
    if (res.ok) await load();
    else alert('Delete failed');
  }

  async function changeCategory(postId: number, categoryId: number | null) {
    const body = { category_id: categoryId };
    const res = await apiFetch(`/api/posts/${postId}`, { method: 'PUT', body: JSON.stringify(body) });
    if (res.ok) await load();
    else alert('Update failed');
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Admin Area</h2>
        <div>
          <button className="px-2 py-1 rounded border" onClick={() => onLogout && onLogout()}>Logout</button>
        </div>
      </div>

      <p className="mt-2">Welcome, admin <strong>{user?.username}</strong>.</p>

      <section className="mt-6">
        <h3 className="font-semibold">All Posts</h3>
        <div className="mt-2 grid gap-2">
          {posts.map((p) => (
            <div key={p.id} className="p-2 border rounded flex items-center justify-between">
              <div className="flex-1">
                <div className="font-medium">{p.title}</div>
                <div className="text-sm text-muted-foreground">By {p.username} — {p.created_at}</div>
                <div className="text-sm">{p.description}</div>
              </div>
              <div className="ml-4 flex items-center gap-2">
                <select value={p.category_id ?? ""} onChange={(e) => changeCategory(p.id, e.target.value ? Number(e.target.value) : null)} className="border p-1">
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <button onClick={() => deletePost(p.id)} className="px-2 py-1 border rounded text-sm text-red-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AdminPage;
