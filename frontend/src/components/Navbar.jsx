import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from './Avatar';
import { Close, Menu, Moon, Sun } from './Icons';

const linkClass = ({ isActive }) =>
  `py-1 text-sm font-semibold transition-colors ${isActive ? 'mark text-ink' : 'text-muted hover:text-ink'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = (
    <>
      <NavLink to="/" end className={linkClass} onClick={close}>
        Read
      </NavLink>
      <NavLink to="/write" className={linkClass} onClick={close}>
        Write
      </NavLink>
      {user && (
        <NavLink to="/dashboard" className={linkClass} onClick={close}>
          Dashboard
        </NavLink>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5">
        <Link to="/" onClick={close} className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-[5px] bg-hi text-sm font-extrabold text-on-hi">b</span>
          Blogify
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {links}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-sm text-muted transition-colors hover:text-ink"
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {dark ? <Sun /> : <Moon />}
          </button>

          {user ? (
            <div className="hidden items-center gap-3 md:flex">
              <Link to="/dashboard" className="flex items-center gap-2 text-sm font-semibold">
                <Avatar name={user.username} size={28} />
                {user.username}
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
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn text-ink hover:text-accent">
                Log in
              </Link>
              <Link to="/register" className="btn btn-hi">
                Join Blogify
              </Link>
            </div>
          )}

          <button
            type="button"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-sm md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-paper px-5 py-5 md:hidden">
          <nav className="flex flex-col items-start gap-4" aria-label="Mobile">
            {links}
          </nav>
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-5">
            {user ? (
              <>
                <span className="mr-auto flex items-center gap-2 text-sm font-semibold">
                  <Avatar name={user.username} size={28} />
                  {user.username}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    logout();
                    close();
                    navigate('/');
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" onClick={close}>
                  Log in
                </Link>
                <Link to="/register" className="btn btn-hi" onClick={close}>
                  Join Blogify
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
