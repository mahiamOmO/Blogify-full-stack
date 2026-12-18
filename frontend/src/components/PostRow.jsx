import { Link } from 'react-router-dom';
import { compact, excerpt, formatDate, readingTime } from '../lib/util';
import Avatar from './Avatar';
import Cover from './Cover';
import { Comment, Star } from './Icons';

export function PostMeta({ post }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      <span className="flex items-center gap-2 font-semibold text-ink">
        <Avatar name={post.author.username} size={24} />
        {post.author.username}
      </span>
      <span>{formatDate(post.createdAt)}</span>
      <span>{readingTime(post.content)} min read</span>
    </div>
  );
}

export default function PostRow({ post }) {
  return (
    <article className="group grid grid-cols-[1fr_7rem] gap-5 border-b border-line py-7 sm:grid-cols-[1fr_11rem] sm:gap-8">
      <div className="min-w-0">
        <Link to={`/?category=${post.category.id}`} className="text-sm font-semibold text-accent hover:underline">
          {post.category.name}
        </Link>
        <h3 className="mt-1 text-xl font-bold leading-snug tracking-tight sm:text-2xl">
          <Link to={`/post/${post.id}`} className="sweep">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 hidden font-body text-lg leading-relaxed text-muted sm:block">{excerpt(post.content)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <PostMeta post={post} />
        </div>
        <div className="mt-2 flex items-center gap-4 text-sm text-muted">
          <span className="flex items-center gap-1.5">
            <Star width={16} height={16} />
            {compact(post.claps)}
          </span>
          <span className="flex items-center gap-1.5">
            <Comment width={16} height={16} />
            {compact(post.commentsCount || 0)}
          </span>
        </div>
      </div>
      <Link to={`/post/${post.id}`} tabIndex={-1} aria-hidden="true" className="self-start">
        <Cover post={post} className="aspect-[4/3] w-full rounded-sm" />
      </Link>
    </article>
  );
}

export function PostRowSkeleton() {
  return (
    <div className="grid animate-pulse grid-cols-[1fr_7rem] gap-5 border-b border-line py-7 sm:grid-cols-[1fr_11rem] sm:gap-8">
      <div>
        <div className="h-4 w-20 rounded bg-line" />
        <div className="mt-3 h-7 w-4/5 rounded bg-line" />
        <div className="mt-3 hidden h-4 w-full rounded bg-line sm:block" />
        <div className="mt-2 hidden h-4 w-2/3 rounded bg-line sm:block" />
        <div className="mt-4 h-4 w-48 rounded bg-line" />
      </div>
      <div className="aspect-[4/3] rounded-sm bg-line" />
    </div>
  );
}
