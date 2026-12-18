import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { postsApi } from '../lib/posts';
import { compact, formatDate, timeAgo } from '../lib/util';

const plural = (n, word) => `${compact(n)} ${word}${n === 1 ? '' : 's'}`;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(null);

  useEffect(() => {
    let live = true;
    postsApi
      .mine(user)
      .then((p) => live && setPosts(p))
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [user]);

  const remove = async (id) => {
    try {
      await postsApi.remove(id, user);
      setPosts((list) => list.filter((p) => p.id !== id));
      setConfirming(null);
      push('Post deleted');
    } catch (e) {
      push(e.message, 'error');
    }
  };

  const totals = (posts || []).reduce(
    (t, p) => ({
      views: t.views + p.postViews,
      claps: t.claps + p.claps,
      likes: t.likes + p.likes.length,
    }),
    { views: 0, claps: 0, likes: 0 }
  );

  const stats = [
    ['Posts', posts ? posts.length : '–'],
    ['Reads', posts ? compact(totals.views) : '–'],
    ['Claps', posts ? compact(totals.claps) : '–'],
    ['Likes', posts ? compact(totals.likes) : '–'],
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <header className="flex flex-wrap items-center gap-5 border-b border-line pb-8">
        <Avatar name={user.username} size={64} />
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{user.username}</h1>
          <p className="mt-1 text-sm text-muted">
            {user.email}
            <span className="ml-4">{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span>
            <span className="ml-4">{user.accountLevel.charAt(0).toUpperCase() + user.accountLevel.slice(1)} level</span>
            {user.isVerified ? <span className="ml-4">Verified</span> : <span className="ml-4">Email not verified</span>}
          </p>
          {user.lastLogin && <p className="mt-0.5 text-sm text-muted">Last login {timeAgo(user.lastLogin)}</p>}
        </div>
        <div className="ml-auto flex gap-3">
          <Link to="/write" className="btn btn-hi">
            Write a post
          </Link>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <dl className="grid grid-cols-2 divide-x divide-line border-b border-line sm:grid-cols-4">
        {stats.map(([label, value], i) => (
          <div key={label} className={`py-6 ${i === 0 ? 'pr-6' : 'px-6'}`}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-3xl font-extrabold tabular-nums tracking-tight">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10" aria-labelledby="your-posts">
        <h2 id="your-posts" className="text-2xl font-bold tracking-tight">
          Your posts
        </h2>

        {error && (
          <p role="alert" className="mt-6 font-semibold text-danger">
            {error}
          </p>
        )}

        {!error && posts === null && <p className="mt-6 text-muted">Loading your posts…</p>}

        {posts && posts.length === 0 && (
          <div className="py-12">
            <p className="text-xl font-bold">You haven’t written anything yet</p>
            <p className="mt-2 max-w-md text-muted">Your first post takes a few minutes. Drafts you schedule show up here too.</p>
            <Link to="/write" className="btn btn-primary mt-6">
              Write your first post
            </Link>
          </div>
        )}

        {posts && posts.length > 0 && (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {posts.map((p) => {
              const scheduled = p.scheduledPublished && new Date(p.scheduledPublished) > new Date();
              return (
                <li key={p.id} className="group flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
                  <div className="min-w-0 flex-1 basis-64">
                    <Link to={`/post/${p.id}`} className="sweep text-lg font-bold leading-snug">
                      {p.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted">
                      {p.category.name}
                      <span className="ml-4">{formatDate(p.createdAt)}</span>
                      <span
                        className={`ml-4 rounded-full px-2 py-0.5 text-xs font-semibold ${
                          scheduled ? 'bg-hi text-on-hi' : 'border border-line'
                        }`}
                      >
                        {scheduled ? `Scheduled for ${formatDate(p.scheduledPublished)}` : 'Published'}
                      </span>
                    </p>
                  </div>
                  <p className="text-sm tabular-nums text-muted">
                    {plural(p.postViews, 'read')}, {plural(p.claps, 'clap')}, {plural(p.commentsCount || 0, 'comment')}
                  </p>
                  <div className="flex items-center gap-2">
                    <Link to={`/write/${p.id}`} className="btn btn-ghost">
                      Edit
                    </Link>
                    {confirming === p.id ? (
                      <>
                        <button type="button" className="btn btn-danger" onClick={() => remove(p.id)}>
                          Yes, delete
                        </button>
                        <button type="button" className="btn btn-ghost" onClick={() => setConfirming(null)}>
                          Keep it
                        </button>
                      </>
                    ) : (
                      <button type="button" className="btn btn-ghost" onClick={() => setConfirming(p.id)}>
                        Delete
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
