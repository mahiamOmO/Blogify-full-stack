import { Link } from 'react-router-dom';
import { postsMode } from '../lib/posts';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-8 text-sm text-muted">
        <span className="font-extrabold tracking-tight text-ink">Blogify</span>
        <span>Write it down. Send it out.</span>
        <nav className="ml-auto flex gap-6" aria-label="Footer">
          <Link to="/" className="hover:text-ink">
            Read
          </Link>
          <Link to="/write" className="hover:text-ink">
            Write
          </Link>
          <Link to="/dashboard" className="hover:text-ink">
            Dashboard
          </Link>
        </nav>
      </div>
      {postsMode === 'local' && (
        <p className="mx-auto max-w-6xl px-5 pb-8 text-xs text-muted">
          Posts and comments on this site are saved in your own browser until the backend post routes are connected.
        </p>
      )}
    </footer>
  );
}
