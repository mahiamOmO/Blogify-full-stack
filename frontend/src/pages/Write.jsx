import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Cover from '../components/Cover';
import PostBody from '../components/PostBody';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { postsApi } from '../lib/posts';

// <input type="datetime-local"> wants local time without a timezone.
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
};

export default function Write() {
  const { id } = useParams();
  const editing = Boolean(id);
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', content: '', image: '', category: '', schedule: '' });
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    postsApi
      .categories()
      .then((c) => {
        setCategories(c);
        setForm((f) => (f.category ? f : { ...f, category: c[0]?.id || '' }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!editing) return;
    let live = true;
    postsApi
      .get(id, { viewer: user })
      .then((p) => {
        if (!live) return;
        if (p.author.id !== user.id) {
          setError('You can only edit your own posts.');
        } else {
          setForm({
            title: p.title,
            content: p.content,
            image: p.image,
            category: p.category.id,
            schedule: toLocalInput(p.scheduledPublished),
          });
        }
      })
      .catch((e) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [id, editing, user]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.content.trim()) {
      setError('Add a title and some text before publishing.');
      return;
    }
    setBusy(true);
    try {
      const payload = {
        ...form,
        scheduledPublished: form.schedule ? new Date(form.schedule).toISOString() : null,
      };
      const saved = editing ? await postsApi.update(id, payload, user) : await postsApi.create(payload, user);
      push(editing ? 'Changes saved' : form.schedule ? 'Post scheduled' : 'Published');
      navigate(`/post/${saved.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <main className="mx-auto max-w-3xl px-5 py-16 text-muted">Loading post…</main>;
  }

  const blocked = editing && error && !form.title;

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{editing ? 'Edit post' : 'Write a post'}</h1>

      {blocked ? (
        <div className="mt-8" role="alert">
          <p className="font-semibold text-danger">{error}</p>
          <Link to="/dashboard" className="btn btn-ghost mt-5">
            Back to dashboard
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-6">
          <div>
            <label htmlFor="title" className="label">
              Title
            </label>
            <input
              id="title"
              value={form.title}
              onChange={set('title')}
              maxLength={140}
              placeholder="A title people will want to open"
              className="field text-2xl font-bold tracking-tight"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="label">
                Category
              </label>
              <select id="category" value={form.category} onChange={set('category')} className="field">
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="schedule" className="label">
                Publish later
              </label>
              <input id="schedule" type="datetime-local" value={form.schedule} onChange={set('schedule')} className="field" />
            </div>
          </div>

          <div>
            <label htmlFor="image" className="label">
              Cover image link
            </label>
            <input
              id="image"
              type="url"
              value={form.image}
              onChange={set('image')}
              placeholder="https://… (leave empty and Blogify draws a cover)"
              className="field"
            />
            <Cover post={{ title: form.title || 'untitled', image: form.image }} className="mt-3 aspect-[16/6] w-full rounded-sm" />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="content" className="label !mb-0">
                Text
              </label>
              <div className="flex gap-1 text-sm font-semibold" role="group" aria-label="Editor mode">
                <button
                  type="button"
                  aria-pressed={!preview}
                  onClick={() => setPreview(false)}
                  className={`cursor-pointer rounded-sm px-3 py-1 ${!preview ? 'bg-hi text-on-hi' : 'text-muted hover:text-ink'}`}
                >
                  Write
                </button>
                <button
                  type="button"
                  aria-pressed={preview}
                  onClick={() => setPreview(true)}
                  className={`cursor-pointer rounded-sm px-3 py-1 ${preview ? 'bg-hi text-on-hi' : 'text-muted hover:text-ink'}`}
                >
                  Preview
                </button>
              </div>
            </div>
            {preview ? (
              <div className="min-h-[22rem] rounded-sm border border-line bg-surface p-6">
                {form.content.trim() ? <PostBody content={form.content} /> : <p className="text-muted">Nothing to preview yet.</p>}
              </div>
            ) : (
              <textarea
                id="content"
                value={form.content}
                onChange={set('content')}
                rows={16}
                placeholder="Start writing. Leave a blank line between paragraphs."
                className="field min-h-[22rem] resize-y font-body text-lg leading-relaxed"
              />
            )}
            <p className="mt-1.5 text-sm text-muted">Start a line with ## and a space to make a heading.</p>
          </div>

          <p role="alert" className={`text-sm font-semibold text-danger ${error ? '' : 'hidden'}`}>
            {error}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn btn-hi px-6 py-3" disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Save changes' : form.schedule ? 'Schedule post' : 'Publish'}
            </button>
            <Link to={editing ? `/post/${id}` : '/'} className="btn btn-ghost py-3">
              Cancel
            </Link>
          </div>
        </form>
      )}
    </main>
  );
}
