import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthShell, { PasswordField } from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { user, register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Use a password with at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      const u = await register({ username: form.username.trim(), email: form.email.trim(), password: form.password });
      push(`Account created. Welcome, ${u.username}`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Join Blogify" intro="Create an account to write posts, comment and react." art="blogify join">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="username" className="label">
            Username
          </label>
          <input
            id="username"
            value={form.username}
            onChange={set('username')}
            autoComplete="username"
            required
            className="field"
          />
        </div>
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={set('email')}
            autoComplete="email"
            required
            className="field"
          />
        </div>
        <PasswordField
          id="password"
          label="Password"
          value={form.password}
          onChange={set('password')}
          autoComplete="new-password"
          hint="At least 6 characters."
        />

        <p role="alert" className={`text-sm font-semibold text-danger ${error ? '' : 'hidden'}`}>
          {error}
        </p>

        <button
          type="submit"
          className="btn btn-primary w-full py-3"
          disabled={busy || !form.username.trim() || !form.email.trim() || !form.password}
        >
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" state={{ from }} className="font-semibold text-accent hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
