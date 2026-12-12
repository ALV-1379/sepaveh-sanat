import { Link } from 'react-router';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { publicPath } from '../../features/catalog';

const drawings = {
  'indirect-stone-dryer': (
    <>
      <path d="M5 43V15l24-9 29 8v29l-24 10zM5 15l29 8 24-9M34 23v30M12 45V23l16 5v22M40 26l12-5m-12 10 12-5m-12 10 12-5" />
      <path className="trace" d="m15 31 10 3m-10 2 10 3m-10 2 10 3" />
    </>
  ),
  'radiant-furnace': (
    <>
      <path d="m4 20 34-13 22 7-34 14zM4 20v7l22 8 34-14v-7M26 28v7M17 15l20 8M28 11l20 7" />
      <path
        className="trace"
        d="M17 38q-5 5 0 9t0 9m12-16q-5 5 0 9t0 8m12-21q-5 5 0 9t0 9m12-23q-5 5 0 9t0 9"
      />
    </>
  ),
  'industrial-ventilation-fans': (
    <>
      <path d="M6 53h52M10 53V28a22 22 0 0 1 22-22h24v22a22 22 0 0 1-22 22H10M48 46l5 7" />
      <circle cx="32" cy="28" r="16" />
      <circle cx="32" cy="28" r="4" />
      <g className="trace">
        {[0, 90, 180, 270].map((a) => (
          <path
            key={a}
            transform={'rotate(' + a + ' 32 28)'}
            d="M32 24q-6-4-1-8l6 1-3 7"
          />
        ))}
      </g>
    </>
  ),
};
export function Solutions({ entries = [], locale, fa }) {
  const featured = Object.keys(drawings)
    .map((k) => entries.find((e) => e.slug === k))
    .filter(Boolean);
  if (!featured.length) return null;
  return (
    <nav
      className="container solutions"
      aria-label={fa ? 'دسترسی سریع به تجهیزات' : 'Equipment shortcuts'}
    >
      {featured.map(({ slug, published }) => (
        <Link key={slug} to={publicPath(locale, 'products/' + slug)}>
          <svg
            viewBox="0 0 64 64"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            {drawings[slug]}
          </svg>
          <span>{published.title}</span>
          {fa ? <ArrowUpLeft /> : <ArrowUpRight />}
        </Link>
      ))}
    </nav>
  );
}
