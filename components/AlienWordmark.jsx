import { wordmark } from '@/lib/scaleSign';

/**
 * The Alien Signal letters as a flat drawing, without scales.
 * Used small in the header, and as the first paint of the big sign on the home.
 */
export default function AlienWordmark({ lines = ['ALIEN SIGNAL'], className = '', pad = 0, title }) {
  const { d, eyes, width, height, stroke } = wordmark(lines);
  return (
    <svg
      className={className}
      viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
    >
      <path d={d} fill="none" stroke="currentColor" strokeWidth={stroke} />
      {eyes.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="10" fill="var(--color-orange-primary)" />
      ))}
    </svg>
  );
}

/** The triangle with the eye: the short form of the logo. */
export function AlienMark({ className = '', title }) {
  return (
    <svg className={className} width="30" height="28" viewBox="0 0 30 28" {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
      <path d="M15 3 28 26H2Z" fill="none" stroke="var(--color-green-primary)" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="15" cy="18.5" r="3.4" fill="var(--color-orange-primary)" />
    </svg>
  );
}

