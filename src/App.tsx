import { useEffect, useState, type JSX } from "react";
import Comments from "./components/Comments";
// @ts-ignore
import "./index.css";
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import UserPage from "./pages/UserPage";
import AdminPage from "./pages/AdminPage";
import { me as apiMe, logout as apiLogout, getToken, setToken, apiFetch } from "./lib/clientAuth";

function RequireAuth({ user, children }: { user: any | null | undefined; children: JSX.Element }) {
  if (user === undefined) return <div>Checking authentication…</div>;
  if (user === null) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ user, children }: { user: any | null | undefined; children: JSX.Element }) {
  if (user === undefined) return <div>Checking authentication…</div>;
  if (user === null) return <Navigate to="/login" replace />;
  if (!user?.is_admin) return <div className="max-w-md mx-auto p-4 text-destructive">Not authorized. Admins only.</div>;
  return children;
}

function Home({ user }: { user: any | null | undefined }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<number | null>(null);
  const [categories, setCategories] = useState<any[]>([]);

  async function load(q?: string | null, cat?: number | null) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (cat) params.set('category', String(cat));
    const url = '/api/posts' + (params.toString() ? `?${params.toString()}` : '');
    const res = await fetch(url);
    const data = await res.json();
    setPosts(data.posts ?? []);
    if (user) {
      try {
        const favRes = await apiFetch('/api/users/favorites');
        if (favRes.ok) {
          setFavoriteIds((favRes.data.favorites ?? []).map((f: any) => f.post_id));
        }
      } catch (e) {
        // ignore
      }
    } else {
      setFavoriteIds([]);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const c = await fetch('/api/categories');
        if (c.ok) {
          const cd = await c.json();
          setCategories(cd.categories ?? []);
        }
      } catch (e) {
        // ignore
      }
      await load(search || null, category ?? null);
    })();
  }, [user]);

  useEffect(() => {
    const t = setTimeout(() => load(search || null, category ?? null), 250);
    return () => clearTimeout(t);
  }, [search, category]);

  async function toggleFavorite(postId: number) {
    if (!user) {
      alert('Please login to favorite posts');
      return;
    }
    const favorited = favoriteIds.includes(postId);
    try {
      if (!favorited) {
        await apiFetch(`/api/posts/${postId}/favorite`, { method: 'POST' });
      } else {
        await apiFetch(`/api/posts/${postId}/favorite`, { method: 'DELETE' });
      }
      await load();
    } catch (e) {
      console.error(e);
    }
  }

  async function handleDelete(postId: number) {
    if (!confirm('Delete this post?')) return;
    const res = await apiFetch(`/api/posts/${postId}`, { method: 'DELETE' });
    if (res.ok) await load();
    else alert('Delete failed');
  }

  async function handleEdit(post: any) {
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

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Home</h1>
          <p className="mt-2">Browse posts below.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts..."
            className="border rounded px-2 py-1"
          />
          <select value={category ?? ""} onChange={(e) => setCategory(e.target.value ? Number(e.target.value) : null)} className="border rounded px-2 py-1">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button onClick={() => { setSearch(""); setCategory(null); }} className="px-2 py-1 border rounded">Clear</button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4">
        {posts.map((p) => (
          <div key={p.id} className="p-3 border rounded">
            <div className="flex items-start gap-4">
              {p.image_url ? <img src={p.image_url} alt={p.title} style={{ width: 120, height: 80, objectFit: 'cover' }} /> : <div style={{ width: 120, height: 80, background: '#eee' }} />}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{p.title}</h3>
                  <div>
                    <button
                      onClick={() => toggleFavorite(p.id)}
                      className={`px-2 py-1 mr-2 border rounded text-sm ${!user ? 'opacity-50 cursor-not-allowed' : ''}`}
                      disabled={!user}
                      title={!user ? 'Login to favorite posts' : ''}
                    >
                      {favoriteIds.includes(p.id) ? 'Unfavorite' : 'Favorite'}
                    </button>
                    {user && p.user_id === user.id && (
                      <>
                        <button onClick={() => handleEdit(p)} className="px-2 py-1 mr-2 border rounded text-sm">Edit</button>
                        <button onClick={() => handleDelete(p.id)} className="px-2 py-1 border rounded text-sm text-red-600">Delete</button>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">{p.category_name ?? 'Uncategorized'} — {p.username}</div>
                <p className="mt-2">{p.description}</p>
                <div className="mt-2 font-medium">{p.price ? `$${p.price}` : ''}</div>
                <div>
                  <Comments postId={p.id} currentUserId={user?.id ?? null} postOwnerId={p.user_id ?? null} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function App() {
  const [user, setUser] = useState<any | null | undefined>(undefined); // undefined = loading

  useEffect(() => {
    (async () => {
      const token = getToken();
      if (!token) {
        setUser(null);
        return;
      }
      try {
        const res = await apiMe();
        if (res.ok) setUser(res.data?.user ?? null);
        else {
          setUser(null);
          localStorage.removeItem("token");
        }
      } catch (e) {
        setUser(null);
      }
    })();
  }, []);

  return (
    <BrowserRouter>
      <AppInner user={user} setUser={setUser} />
    </BrowserRouter>
  );
}

function AppInner({ user, setUser }: { user: any | null | undefined; setUser: (u: any) => void }) {
  const navigate = useNavigate();

  const handleAuth = (userData: any, token: string) => {
    try {
      setToken(token);
    } catch (e) { }
    setUser(userData);
    navigate("/user");
  };

  const handleLogout = () => {
    try {
      apiLogout();
      localStorage.removeItem("token");
    } catch (e) { }
    setUser(null);
    navigate("/");
  };

  return (
    <div className="p-4">
      <nav className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <Link to="/" className="text-primary hover:underline">Home</Link>
        {user === null && (
          <>
            <span className="text-muted-foreground">|</span>
            <Link to="/register" className="text-primary hover:underline">Register</Link>
            <span className="text-muted-foreground">|</span>
            <Link to="/login" className="text-primary hover:underline">Login</Link>
          </>
        )}
        <span className="text-muted-foreground">|</span>
        <Link to="/user" className="hover:underline">User</Link>
        <span className="text-muted-foreground">|</span>
        <Link to="/admin" className="hover:underline">Admin</Link>
        {user && (
          <span className="ml-3 flex items-center gap-2 text-sm">
            <span>Logged in as <strong>{user.username}</strong></span>
            <button onClick={handleLogout} className="ml-2 px-2 py-1 rounded bg-gray-200 hover:bg-gray-300 text-sm">Logout</button>
          </span>
        )}
      </nav>

      <hr />

      <div className="mt-3">
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/register" element={user ? <Navigate to="/user" replace /> : <Register onAuth={handleAuth} />} />
          <Route path="/login" element={user ? <Navigate to="/user" replace /> : <Login onAuth={handleAuth} />} />
          <Route path="/user" element={
            <RequireAuth user={user}>
              <UserPage user={user} onLogout={handleLogout} />
            </RequireAuth>
          } />
          <Route path="/admin" element={
            <RequireAuth user={user}>
              <RequireAdmin user={user}>
                <AdminPage user={user} onLogout={handleLogout} />
              </RequireAdmin>
            </RequireAuth>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
