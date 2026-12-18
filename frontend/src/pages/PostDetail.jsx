import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Cover from '../components/Cover';
import { Comment, Eye, Share, Star, ThumbDown, ThumbUp } from '../components/Icons';
import PostBody from '../components/PostBody';
import PostRow, { PostMeta } from '../components/PostRow';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { postsApi } from '../lib/posts';
import { compact, timeAgo } from '../lib/util';

function ReadingProgress({ watch }) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [watch]);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-1" aria-hidden="true">
      <div className="h-full origin-left bg-hi" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}

function ReactionButton({ icon: Icon, label, count, active, onClick, pressed }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
        active ? 'border-hi bg-hi text-on-hi' : 'border-line text-ink hover:border-ink'
      }`}
    >
      <Icon width={18} height={18} />
      <span>{label}</span>
      {count !== undefined && <span className="tabular-nums opacity-80">{compact(count)}</span>}
    </button>
  );
}

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let live = true;
    setPost(null);
    setError(null);
    window.scrollTo(0, 0);
    postsApi
      .get(id, { viewer: user })
      .then((p) => {
        if (!live) return;
        setPost(p);
        document.title = `${p.title} | Blogify`;
        postsApi.comments(id).then((c) => live && setComments(c)).catch(() => {});
        postsApi
          .list({ category: p.category.id })
          .then((r) => live && setRelated(r.filter((x) => x.id !== p.id).slice(0, 2)))
          .catch(() => {});
      })
      .catch((e) => live && setError(e));
    return () => {
      live = false;
      document.title = 'Blogify';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const needLogin = useCallback(
    (what) => {
      push(`Log in to ${what}.`, 'error');
      navigate('/login', { state: { from: location.pathname } });
    },
    [push, navigate, location.pathname]
  );

  const run = async (fn) => {
    try {
      setPost(await fn());
    } catch (e) {
      push(e.message, 'error');
    }
  };

  const react = (type) => (user ? run(() => postsApi.react(id, type, user)) : needLogin('react to posts'));
  const clap = () => (user ? run(() => postsApi.clap(id)) : needLogin('clap for posts'));

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: post.title, url });
      else {
        await navigator.clipboard.writeText(url);
        push('Link copied');
      }
      run(() => postsApi.share(id));
    } catch {
      /* the share sheet was dismissed */
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!user) return needLogin('comment');
    if (!text.trim()) return;
    setSending(true);
    try {
      const c = await postsApi.addComment(id, text, user);
      setComments((list) => [c, ...list]);
      setPost((p) => ({ ...p, commentsCount: (p.commentsCount || 0) + 1 }));
      setText('');
      push('Comment posted');
    } catch (err) {
      push(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const removeComment = async (cid) => {
    try {
      await postsApi.removeComment(cid, user);
      setComments((list) => list.filter((c) => c.id !== cid));
      setPost((p) => ({ ...p, commentsCount: Math.max(0, (p.commentsCount || 1) - 1) }));
    } catch (err) {
      push(err.message, 'error');
    }
  };

  const removePost = async () => {
    try {
      await postsApi.remove(id, user);
      push('Post deleted');
      navigate('/dashboard');
    } catch (err) {
      push(err.message, 'error');
    }
  };

  if (error) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-24">
        <h1 className="text-4xl font-extrabold tracking-tight">
          {error.status === 404 ? 'That post doesn’t exist' : 'Couldn’t load this post'}
        </h1>
        <p className="mt-3 text-muted">
          {error.status === 404 ? 'It may have been deleted, or the link is wrong.' : error.message}
        </p>
        <Link to="/" className="btn btn-primary mt-8">
          Back to all posts
        </Link>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="mx-auto max-w-3xl animate-pulse px-5 py-16" aria-busy="true">
        <div className="h-4 w-24 rounded bg-line" />
        <div className="mt-4 h-12 w-full rounded bg-line" />
        <div className="mt-3 h-12 w-2/3 rounded bg-line" />
        <div className="mt-10 aspect-[16/9] rounded-sm bg-line" />
      </main>
    );
  }

  const mine = user && post.author.id === user.id;
  const liked = user && post.likes.includes(user.id);
  const disliked = user && post.dislikes.includes(user.id);

  return (
    <main>
      <ReadingProgress watch={post.id} />

      <header className="mx-auto max-w-3xl px-5 pt-12 sm:pt-16">
        <Link to={`/?category=${post.category.id}`} className="text-sm font-semibold text-accent hover:underline">
          {post.category.name}
        </Link>
        <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">{post.title}</h1>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <PostMeta post={post} />
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <Eye width={16} height={16} />
            {compact(post.postViews)} reads
          </span>
        </div>
        {post.scheduledPublished && new Date(post.scheduledPublished) > new Date() && (
          <p className="mt-4 rounded-sm bg-hi px-3 py-2 text-sm font-semibold text-on-hi">
            Scheduled. This post is hidden from readers until {new Date(post.scheduledPublished).toLocaleString('en-GB')}.
          </p>
        )}
      </header>

      <div className="mx-auto mt-10 max-w-5xl px-5">
        <Cover post={post} className="aspect-[16/9] w-full rounded-sm" />
      </div>

      <div className="mx-auto mt-12 max-w-3xl px-5">
        <PostBody content={post.content} />

        <div className="mt-12 flex flex-wrap items-center gap-2 border-y border-line py-5" role="group" aria-label="Reactions">
          <ReactionButton icon={Star} label="Clap" count={post.claps} onClick={clap} />
          <ReactionButton
            icon={ThumbUp}
            label="Like"
            count={post.likes.length}
            active={liked}
            pressed={!!liked}
            onClick={() => react('like')}
          />
          <ReactionButton
            icon={ThumbDown}
            label="Dislike"
            count={post.dislikes.length}
            active={disliked}
            pressed={!!disliked}
            onClick={() => react('dislike')}
          />
          <ReactionButton icon={Share} label="Share" count={post.shares} onClick={share} />
        </div>

        {mine && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link to={`/write/${post.id}`} className="btn btn-ghost">
              Edit post
            </Link>
            {!confirmDelete ? (
              <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
                Delete post
              </button>
            ) : (
              <span className="flex items-center gap-3 text-sm">
                <span className="font-semibold">Delete this post for good?</span>
                <button type="button" className="btn btn-danger" onClick={removePost}>
                  Yes, delete
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>
                  Keep it
                </button>
              </span>
            )}
          </div>
        )}

        <section className="mt-14" aria-labelledby="comments-title">
          <h2 id="comments-title" className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Comment width={22} height={22} />
            {post.commentsCount || comments.length} {(post.commentsCount || comments.length) === 1 ? 'comment' : 'comments'}
          </h2>

          <form onSubmit={submitComment} className="mt-5">
            <label htmlFor="comment" className="sr-only">
              Your comment
            </label>
            <textarea
              id="comment"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={user ? 'Add a comment' : 'Log in to add a comment'}
              className="field resize-y"
              disabled={!user}
            />
            <div className="mt-3">
              {user ? (
                <button type="submit" className="btn btn-primary" disabled={sending || !text.trim()}>
                  {sending ? 'Posting…' : 'Post comment'}
                </button>
              ) : (
                <Link to="/login" state={{ from: location.pathname }} className="btn btn-primary">
                  Log in to comment
                </Link>
              )}
            </div>
          </form>

          {comments.length === 0 ? (
            <p className="mt-8 text-muted">No comments yet. Start the conversation.</p>
          ) : (
            <ul className="mt-8 divide-y divide-line border-t border-line">
              {comments.map((c) => (
                <li key={c.id} className="flex gap-3 py-5">
                  <Avatar name={c.author.username} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-semibold">{c.author.username}</span>
                      <span className="ml-3 text-muted">{timeAgo(c.createdAt)}</span>
                    </p>
                    <p className="mt-1 whitespace-pre-line break-words font-body text-lg leading-relaxed">{c.text}</p>
                  </div>
                  {user && (c.author.id === user.id || user.role === 'admin') && (
                    <button
                      type="button"
                      onClick={() => removeComment(c.id)}
                      className="cursor-pointer self-start text-sm text-muted hover:text-danger"
                    >
                      Delete
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-3xl px-5" aria-labelledby="related-title">
          <h2 id="related-title" className="text-2xl font-bold tracking-tight">
            More in {post.category.name}
          </h2>
          <div className="mt-2 border-t border-line">
            {related.map((p) => (
              <PostRow key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
