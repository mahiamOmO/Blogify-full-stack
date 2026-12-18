import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Cover from '../components/Cover';
import { Search } from '../components/Icons';
import PostRow, { PostMeta, PostRowSkeleton } from '../components/PostRow';
import { postsApi } from '../lib/posts';
import { compact, excerpt } from '../lib/util';

function Featured({ post }) {
  return (
    <section className="grid items-center gap-8 border-b border-line py-10 lg:grid-cols-12 lg:gap-12 lg:py-14">
      <Link to={`/post/${post.id}`} className="lg:col-span-7" tabIndex={-1} aria-hidden="true">
        <Cover post={post} className="aspect-[4/3] w-full rounded-sm sm:aspect-[16/10]" />
      </Link>
      <div className="group lg:col-span-5">
        <Link to={`/?category=${post.category.id}`} className="text-sm font-semibold text-accent hover:underline">
          {post.category.name}
        </Link>
        <h1 className="mt-2 text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-5xl">
          <Link to={`/post/${post.id}`} className="sweep">
            {post.title}
          </Link>
        </h1>
        <p className="mt-4 font-body text-xl leading-relaxed text-muted">{excerpt(post.content, 190)}</p>
        <div className="mt-5">
          <PostMeta post={post} />
        </div>
        <Link to={`/post/${post.id}`} className="btn btn-primary mt-6">
          Read the post
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';

  const [input, setInput] = useState(q);
  const [posts, setPosts] = useState(null);
  const [popular, setPopular] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    postsApi.categories().then(setCategories).catch(() => {});
    postsApi
      .list({ sort: 'popular' })
      .then((r) => setPopular(r.slice(0, 5)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let live = true;
    setPosts(null);
    setError('');
    postsApi
      .list({ q, category })
      .then((r) => live && setPosts(r))
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [q, category, reload]);

  // Keep the URL in sync with the search box after a short pause.
  useEffect(() => {
    const t = setTimeout(() => {
      if (input.trim() === q) return;
      const next = new URLSearchParams(params);
      if (input.trim()) next.set('q', input.trim());
      else next.delete('q');
      setParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  const setCategory = (id) => {
    const next = new URLSearchParams(params);
    if (id) next.set('category', id);
    else next.delete('category');
    setParams(next);
  };

  const filtering = Boolean(q || category);
  const featured = !filtering && posts?.[0];
  const rest = featured ? posts.slice(1) : posts;
  const activeName = categories.find((c) => c.id === category)?.name;

  return (
    <main className="mx-auto max-w-6xl px-5">
      {featured && <Featured post={featured} />}

      <div className="grid gap-12 pt-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-label="Posts">
          <div className="flex flex-col gap-4">
            <div className="relative">
              <label htmlFor="search" className="sr-only">
                Search posts
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                id="search"
                type="search"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search by title, text or writer"
                className="field pl-11"
              />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {[{ id: '', name: 'All' }, ...categories].map((c) => {
                const active = category === c.id;
                return (
                  <button
                    key={c.id || 'all'}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                      active ? 'border-hi bg-hi text-on-hi' : 'border-line text-muted hover:border-ink hover:text-ink'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          {filtering && posts && (
            <p className="mt-6 text-sm text-muted" aria-live="polite">
              {posts.length} {posts.length === 1 ? 'post' : 'posts'}
              {q && <> matching “{q}”</>}
              {activeName && <> in {activeName}</>}
            </p>
          )}

          <div className="mt-2">
            {error && (
              <div className="mt-8 rounded-sm border border-danger p-5" role="alert">
                <p className="font-semibold text-danger">Couldn’t load posts</p>
                <p className="mt-1 text-sm text-muted">{error}</p>
                <button type="button" className="btn btn-ghost mt-4" onClick={() => setReload((n) => n + 1)}>
                  Try again
                </button>
              </div>
            )}

            {!error && posts === null && [0, 1, 2].map((i) => <PostRowSkeleton key={i} />)}

            {!error && rest?.map((p) => <PostRow key={p.id} post={p} />)}

            {!error && posts && posts.length === 0 && (
              <div className="py-16">
                <p className="text-2xl font-bold tracking-tight">Nothing here yet</p>
                <p className="mt-2 max-w-md text-muted">
                  {filtering
                    ? 'No posts match this search. Clear the filters or try a different word.'
                    : 'Be the first to publish something.'}
                </p>
                <div className="mt-6 flex gap-3">
                  {filtering && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setInput('');
                        setParams({});
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                  <Link to="/write" className="btn btn-hi">
                    Write a post
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-10 lg:pt-1" aria-label="Sidebar">
          {popular.length > 0 && (
            <section>
              <h2 className="text-lg font-bold tracking-tight">Most read</h2>
              <ol className="mt-4 divide-y divide-line border-y border-line">
                {popular.map((p, i) => (
                  <li key={p.id} className="group flex gap-4 py-4">
                    <span className="w-6 shrink-0 text-2xl font-extrabold leading-none text-line">{i + 1}</span>
                    <div className="min-w-0">
                      <Link to={`/post/${p.id}`} className="sweep font-semibold leading-snug">
                        {p.title}
                      </Link>
                      <p className="mt-1 text-sm text-muted">
                        {p.author.username}, {compact(p.postViews)} reads
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="rounded-sm bg-hi p-6 text-on-hi">
            <h2 className="text-xl font-extrabold leading-tight tracking-tight">Have something to say?</h2>
            <p className="mt-2 text-[0.95rem] leading-relaxed">
              Write a post, pick a category and publish it now or schedule it for later.
            </p>
            <Link
              to="/write"
              className="btn mt-5 bg-[#14213d] text-[#eef1f6] hover:bg-[#3443e6]"
            >
              Start writing
            </Link>
          </section>
        </aside>
      </div>
    </main>
  );
}
