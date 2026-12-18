import { hash } from '../lib/util';

const TINTS = ['#FFE14D', '#BFC7FF', '#FFC2B3', '#C9EBD8', '#E3D5FF'];

export default function Avatar({ name = '?', size = 28 }) {
  const bg = TINTS[hash(name) % TINTS.length];
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold text-[#14213D]"
      style={{ width: size, height: size, background: bg, fontSize: size * 0.42 }}
    >
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}
