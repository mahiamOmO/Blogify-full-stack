import { useState } from 'react';
import { hash, rng } from '../lib/util';

const PALETTES = [
  ['#14213D', '#FFE14D', '#5B6CFF', '#EEF1F6'],
  ['#5B6CFF', '#14213D', '#FFE14D', '#FF7A59'],
  ['#FFE14D', '#14213D', '#5B6CFF', '#F8FAFD'],
  ['#FF7A59', '#14213D', '#FFE14D', '#EEF1F6'],
  ['#DDE3F0', '#14213D', '#5B6CFF', '#FFE14D'],
  ['#14213D', '#FF7A59', '#EEF1F6', '#5B6CFF'],
];

const SHAPES = [
  (c) => <circle cx="50" cy="50" r="40" fill={c} />,
  (c) => <path d="M0 0H100A100 100 0 0 1 0 100Z" fill={c} />,
  (c) => <path d="M0 50A50 50 0 0 1 100 50Z" fill={c} transform="translate(0 25)" />,
  (c) => <rect x="14" y="14" width="72" height="72" fill={c} />,
  (c) => <path d="M0 100V0H100Z" fill={c} />,
  (c) => <circle cx="50" cy="50" r="22" fill={c} />,
];

/** A Bauhaus-style grid generated from the post's title, so every post has its own cover with no image hosting. */
function Art({ seed }) {
  const rand = rng(hash(seed));
  const pal = PALETTES[Math.floor(rand() * PALETTES.length)];
  const cells = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      if (rand() < 0.18) continue;
      const shape = SHAPES[Math.floor(rand() * SHAPES.length)];
      const color = pal[1 + Math.floor(rand() * 3)];
      const rot = Math.floor(rand() * 4) * 90;
      cells.push(
        <g key={`${row}-${col}`} transform={`translate(${col * 100} ${row * 100})`}>
          <g transform={`rotate(${rot} 50 50)`}>{shape(color)}</g>
        </g>
      );
    }
  }
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="">
      <rect width="400" height="300" fill={pal[0]} />
      {cells}
    </svg>
  );
}

export default function Cover({ post, className = '' }) {
  const [broken, setBroken] = useState(false);
  const showImage = post.image && !broken;
  return (
    <div className={`overflow-hidden bg-line ${className}`}>
      {showImage ? (
        <img
          src={post.image}
          alt=""
          loading="lazy"
          onError={() => setBroken(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Art seed={post.title || post.id} />
      )}
    </div>
  );
}
