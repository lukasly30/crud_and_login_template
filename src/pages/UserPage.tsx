import React, { useEffect, useState } from "react";
import { apiFetch } from "../lib/clientAuth";

export function UserPage({ user, onLogout }: { user: any; onLogout?: () => void }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({ title: "", category_id: "", description: "", price: "", image_url: "" });

  async function load() {
    try {
      const pRes = await apiFetch('/api/users/posts');
      if (pRes.ok) {
        setPosts(pRes.data.posts ?? []);
      }
      const fRes = await apiFetch('/api/users/favorites');
      if (fRes.ok) {
        setFavorites(fRes.data.favorites ?? []);
      }
      const cRes = await fetch('/api/categories');
      if (cRes.ok) {
        const cd = await cRes.json();
        setCategories(cd.categories ?? []);
      }
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      title: form.title,
      category_id: form.category_id ? Number(form.category_id) : null,
      description: form.description || null,
      price: form.price ? Number(form.price) : null,
      image_url: form.image_url || null,
    };
    const res = await apiFetch('/api/posts', { method: 'POST', body: JSON.stringify(body) });
    if (res.ok) {
      setForm({ title: "", category_id: "", description: "", price: "", image_url: "" });
      await load();
    } else {
      alert(res.data?.error || 'Create failed');
    }
  }

  async function removePost(id: number) {
    if (!confirm('Delete this post?')) return;
    const res = await apiFetch(`/api/posts/${id}`, { method: 'DELETE' });
    if (res.ok) await load();
    else alert('Delete failed');
  }

  async function editPost(post: any) {
    const title = prompt('Title', post.title) ?? post.title;
    const description = prompt('Description', post.description ?? '') ?? post.description;
    const priceStr = prompt('Price (number)', post.price ?? '') ?? String(post.price ?? '');
    const image_url = prompt('Image URL', post.image_url ?? '') ?? post.image_url;
    const category_id = prompt('Category id (number or blank)', post.category_id ?? '') ?? post.category_id;
    const body = { title, description, price: priceStr ? Number(priceStr) : null, image_url, category_id: category_id ? Number(category_id) : null };
    const res = await apiFetch(`/api/posts/${post.id}`, { method: 'PUT', body: JSON.stringify(body) });
    if (res.ok) await load();
    else alert('Update failed');
  }

  async function removeFavorite(postId: number) {
    const res = await apiFetch(`/api/posts/${postId}/favorite`, { method: 'DELETE' });
    if (res.ok) await load();
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">User Area</h2>
        <div>
          <button className="px-2 py-1 rounded border" onClick={() => onLogout && onLogout()}>Logout</button>
        </div>
      </div>

      <p className="mt-2">Welcome, <strong>{user?.username ?? "user"}</strong>!</p>
      <p>Email: {user?.email}</p>
      <p>Admin: {user?.is_admin ? "Yes" : "No"}</p>

      <section className="mt-6">
        <h3 className="font-semibold">Create Post</h3>
        <form onSubmit={submit} className="mt-2 grid grid-cols-1 gap-2">
          <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="border p-2" />
          <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="border p-2">
            <option value="">Select category (optional)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border p-2" />
          <input placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border p-2" />
          <input placeholder="Image URL" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="border p-2" />
          <div>
            <button className="px-3 py-1 rounded bg-primary text-white">Create</button>
          </div>
        </form>
      </section>

      <section className="mt-6">
        <h3 className="font-semibold">Your Posts</h3>
        <div className="mt-2 grid gap-2">
          {posts.map((p) => (
            <div key={p.id} className="p-2 border rounded">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{p.title}</div>
                  <div className="text-sm text-muted-foreground">{p.category_name ?? 'Uncategorized'}</div>
                </div>
                <div>
                  <button onClick={() => editPost(p)} className="px-2 py-1 mr-2 border rounded text-sm">Edit</button>
                  <button onClick={() => removePost(p.id)} className="px-2 py-1 border rounded text-sm text-red-600">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h3 className="font-semibold">Favorites</h3>
        <div className="mt-2 grid gap-2">
          {favorites.map((f) => (
            <div key={f.id} className="p-2 border rounded flex items-center justify-between">
              <div>
                <div className="font-medium">{f.title}</div>
              </div>
              <div>
                <button onClick={() => removeFavorite(f.post_id)} className="px-2 py-1 border rounded text-sm">Remove</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default UserPage;
