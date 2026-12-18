/**
 * Posts data layer. The UI only talks to `postsApi`, so switching between the two
 * implementations below is a one-line env change (VITE_POSTS_MODE=local | api).
 *
 *  - local: posts, comments and reactions live in the visitor's browser (localStorage).
 *           Works today, because the backend has no post routes yet.
 *  - api:   talks to your Express backend. The paths are listed in ROUTES; change them
 *           there if your backend names them differently.
 */
import { ApiError, http } from './http';
import { CATEGORIES, seedData } from './seed';
import { isLive } from './util';

export const postsMode = (import.meta.env.VITE_POSTS_MODE || 'local').toLowerCase() === 'api' ? 'api' : 'local';

/* ------------------------------------------------------------------ */
/* Local (browser) implementation                                      */
/* ------------------------------------------------------------------ */

const K = { posts: 'blogify:posts:v1', comments: 'blogify:comments:v1', viewed: 'blogify:viewed' };

function read(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
}

function load() {
  let posts = read(K.posts, null);
  let comments = read(K.comments, null);
  if (!posts || !comments) {
    const seed = seedData();
    posts = seed.posts;
    comments = seed.comments;
    write(K.posts, posts);
    write(K.comments, comments);
  }
  return { posts, comments };
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const notFound = () => new ApiError('Post not found', 404);
const forbidden = () => new ApiError('You can only change your own posts', 403);

const withCount = (post, comments) => ({
  ...post,
  commentsCount: comments.filter((c) => c.postId === post.id).length,
});

const local = {
  async categories() {
    return CATEGORIES;
  },

  async list({ q = '', category = '', sort = 'latest' } = {}) {
    const { posts, comments } = load();
    let items = posts.filter(isLive);
    if (category) items = items.filter((p) => p.category?.id === category);
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      items = items.filter((p) => `${p.title} ${p.content} ${p.author.username}`.toLowerCase().includes(s));
    }
    items.sort(
      sort === 'popular'
        ? (a, b) => b.postViews - a.postViews
        : (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return items.map((p) => withCount(p, comments));
  },

  async mine(user) {
    const { posts, comments } = load();
    return posts
      .filter((p) => p.author.id === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((p) => withCount(p, comments));
  },

  async get(id, { viewer } = {}) {
    const { posts, comments } = load();
    const post = posts.find((p) => p.id === id);
    if (!post || (!isLive(post) && viewer?.id !== post.author.id)) throw notFound();

    // Count one view per post per browser session.
    let viewed = [];
    try {
      viewed = JSON.parse(sessionStorage.getItem(K.viewed)) || [];
    } catch {
      /* ignore */
    }
    if (!viewed.includes(id)) {
      post.postViews += 1;
      write(K.posts, posts);
      try {
        sessionStorage.setItem(K.viewed, JSON.stringify([...viewed, id]));
      } catch {
        /* ignore */
      }
    }
    return withCount(post, comments);
  },

  async create(data, user) {
    const { posts } = load();
    const post = {
      id: uid(),
      title: data.title.trim(),
      content: data.content.trim(),
      image: data.image?.trim() || '',
      category: CATEGORIES.find((c) => c.id === data.category) || CATEGORIES[0],
      author: { id: user.id, username: user.username },
      claps: 0,
      shares: 0,
      postViews: 0,
      likes: [],
      dislikes: [],
      createdAt: new Date().toISOString(),
      scheduledPublished: data.scheduledPublished || null,
    };
    write(K.posts, [post, ...posts]);
    return post;
  },

  async update(id, data, user) {
    const { posts } = load();
    const post = posts.find((p) => p.id === id);
    if (!post) throw notFound();
    if (post.author.id !== user.id) throw forbidden();
    Object.assign(post, {
      title: data.title.trim(),
      content: data.content.trim(),
      image: data.image?.trim() || '',
      category: CATEGORIES.find((c) => c.id === data.category) || post.category,
      scheduledPublished: data.scheduledPublished || null,
    });
    write(K.posts, posts);
    return post;
  },

  async remove(id, user) {
    const { posts, comments } = load();
    const post = posts.find((p) => p.id === id);
    if (!post) throw notFound();
    if (post.author.id !== user.id && user.role !== 'admin') throw forbidden();
    write(
      K.posts,
      posts.filter((p) => p.id !== id)
    );
    write(
      K.comments,
      comments.filter((c) => c.postId !== id)
    );
  },

  async react(id, type, user) {
    const { posts, comments } = load();
    const post = posts.find((p) => p.id === id);
    if (!post) throw notFound();
    const mine = type === 'like' ? 'likes' : 'dislikes';
    const other = type === 'like' ? 'dislikes' : 'likes';
    post[other] = post[other].filter((u) => u !== user.id);
    post[mine] = post[mine].includes(user.id) ? post[mine].filter((u) => u !== user.id) : [...post[mine], user.id];
    write(K.posts, posts);
    return withCount(post, comments);
  },

  async clap(id) {
    const { posts, comments } = load();
    const post = posts.find((p) => p.id === id);
    if (!post) throw notFound();
    post.claps += 1;
    write(K.posts, posts);
    return withCount(post, comments);
  },

  async share(id) {
    const { posts, comments } = load();
    const post = posts.find((p) => p.id === id);
    if (!post) throw notFound();
    post.shares += 1;
    write(K.posts, posts);
    return withCount(post, comments);
  },

  async comments(id) {
    const { comments } = load();
    return comments.filter((c) => c.postId === id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async addComment(id, text, user) {
    const { comments } = load();
    const comment = {
      id: uid(),
      postId: id,
      text: text.trim(),
      author: { id: user.id, username: user.username },
      createdAt: new Date().toISOString(),
    };
    write(K.comments, [comment, ...comments]);
    return comment;
  },

  async removeComment(commentId, user) {
    const { comments } = load();
    const c = comments.find((x) => x.id === commentId);
    if (!c) return;
    if (c.author.id !== user.id && user.role !== 'admin') throw forbidden();
    write(
      K.comments,
      comments.filter((x) => x.id !== commentId)
    );
  },
};

/* ------------------------------------------------------------------ */
/* Backend implementation                                              */
/* ------------------------------------------------------------------ */

// Assumed REST paths. These do not exist in the backend yet; adjust to match what you build.
const ROUTES = {
  posts: '/api/v1/posts',
  post: (id) => `/api/v1/posts/${id}`,
  like: (id) => `/api/v1/posts/likes/${id}`,
  dislike: (id) => `/api/v1/posts/dislikes/${id}`,
  clap: (id) => `/api/v1/posts/claps/${id}`,
  share: (id) => `/api/v1/posts/shares/${id}`,
  categories: '/api/v1/categories',
  comments: (postId) => `/api/v1/comments/${postId}`,
  comment: (commentId) => `/api/v1/comments/${commentId}`,
};

const idOf = (x) => (x && typeof x === 'object' ? x._id || x.id : x);
const unwrap = (r) => r?.data ?? r?.posts ?? r?.post ?? r?.categories ?? r?.comments ?? r;

function normPost(p) {
  const cat = p.category && typeof p.category === 'object' ? p.category : { _id: p.category };
  const author = p.author && typeof p.author === 'object' ? p.author : { _id: p.author };
  return {
    id: idOf(p),
    title: p.title || p.name || 'Untitled',
    content: p.content || '',
    image: p.image || '',
    category: { id: idOf(cat) || '', name: cat.name || cat.title || 'Uncategorised' },
    author: { id: idOf(author), username: author.username || 'author' },
    claps: p.claps || 0,
    shares: p.shares || 0,
    postViews: p.postViews || 0,
    likes: (p.likes || []).map(idOf),
    dislikes: (p.dislikes || []).map(idOf),
    commentsCount: Array.isArray(p.comments) ? p.comments.length : p.commentsCount || 0,
    createdAt: p.createdAt || new Date().toISOString(),
    scheduledPublished: p.scheduledPublished || null,
  };
}

function normComment(c) {
  const author = c.author && typeof c.author === 'object' ? c.author : { _id: c.author };
  return {
    id: idOf(c),
    postId: idOf(c.postId),
    text: c.text || '',
    author: { id: idOf(author), username: author.username || 'reader' },
    createdAt: c.createdAt || new Date().toISOString(),
  };
}

const toBody = (data) => ({
  title: data.title.trim(),
  content: data.content.trim(),
  image: data.image?.trim() || '',
  category: data.category,
  scheduledPublished: data.scheduledPublished || null,
});

const remote = {
  async categories() {
    try {
      const list = unwrap(await http(ROUTES.categories));
      return (Array.isArray(list) ? list : []).map((c) => ({ id: idOf(c), name: c.name || c.title }));
    } catch {
      return CATEGORIES;
    }
  },

  async list({ q = '', category = '', sort = 'latest' } = {}) {
    const raw = unwrap(await http(ROUTES.posts));
    let items = (Array.isArray(raw) ? raw : []).map(normPost).filter(isLive);
    if (category) items = items.filter((p) => p.category.id === category);
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      items = items.filter((p) => `${p.title} ${p.content} ${p.author.username}`.toLowerCase().includes(s));
    }
    items.sort(
      sort === 'popular'
        ? (a, b) => b.postViews - a.postViews
        : (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return items;
  },

  async mine(user) {
    const raw = unwrap(await http(ROUTES.posts));
    return (Array.isArray(raw) ? raw : [])
      .map(normPost)
      .filter((p) => p.author.id === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async get(id) {
    return normPost(unwrap(await http(ROUTES.post(id))));
  },
  async create(data) {
    return normPost(unwrap(await http(ROUTES.posts, { method: 'POST', body: toBody(data) })));
  },
  async update(id, data) {
    return normPost(unwrap(await http(ROUTES.post(id), { method: 'PUT', body: toBody(data) })));
  },
  async remove(id) {
    await http(ROUTES.post(id), { method: 'DELETE' });
  },
  async react(id, type) {
    await http(type === 'like' ? ROUTES.like(id) : ROUTES.dislike(id), { method: 'PUT' });
    return remote.get(id);
  },
  async clap(id) {
    await http(ROUTES.clap(id), { method: 'PUT' });
    return remote.get(id);
  },
  async share(id) {
    try {
      await http(ROUTES.share(id), { method: 'PUT' });
    } catch {
      /* sharing should never fail because the counter route is missing */
    }
    return remote.get(id);
  },
  async comments(id) {
    const raw = unwrap(await http(ROUTES.comments(id)));
    return (Array.isArray(raw) ? raw : [])
      .map(normComment)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  async addComment(id, text) {
    return normComment(unwrap(await http(ROUTES.comments(id), { method: 'POST', body: { text: text.trim() } })));
  },
  async removeComment(commentId) {
    await http(ROUTES.comment(commentId), { method: 'DELETE' });
  },
};

export const postsApi = postsMode === 'api' ? remote : local;
