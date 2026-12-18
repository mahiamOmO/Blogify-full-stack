import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-28">
      <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">That page doesn’t exist</h1>
      <p className="mt-4 text-lg text-muted">The link may be old, or the address was typed wrong.</p>
      <Link to="/" className="btn btn-primary mt-8">
        Back to all posts
      </Link>
    </main>
  );
}
