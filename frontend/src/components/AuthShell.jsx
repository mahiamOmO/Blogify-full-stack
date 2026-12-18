import { useState } from 'react';
import Cover from './Cover';

export default function AuthShell({ title, intro, art, children }) {
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
      <div className="mx-auto w-full max-w-md lg:mx-0">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 text-muted">{intro}</p>
        <div className="mt-8">{children}</div>
      </div>
      <div className="hidden self-start lg:block">
        <Cover post={{ title: art }} className="aspect-[4/3] w-full rounded-sm" />
      </div>
    </main>
  );
}

export function PasswordField({ id, label, value, onChange, autoComplete, hint }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          className="field pr-16"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm px-2 py-1 text-sm font-semibold text-muted hover:text-ink"
          aria-pressed={show}
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}
