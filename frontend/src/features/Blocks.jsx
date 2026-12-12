import { photoStyle } from './photos';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Factory,
  Headset,
  CalendarDays,
  ArrowLeft,
  ArrowRight,
  Settings,
  Zap,
  Wrench,
} from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router';
import { useData } from '../app/api';
import { contentUrl, publicPath } from './catalog';
const Inquiry = lazy(() =>
  import('./Inquiry').then((module) => ({ default: module.Inquiry })),
);

export const blockTypes = [
  'hero',
  'image-text',
  'video',
  'products',
  'projects',
  'statistics',
  'testimonials',
  'certificates',
  'cta',
  'contact',
  'features',
  'rich-text',
];
const feeds = {
  products: 'PRODUCT',
  projects: 'PROJECT',
  testimonials: 'TESTIMONIAL',
  certificates: 'CERTIFICATE',
};

export function MediaImage({ src, className, eager = false, frame, alt = '' }) {
  if (!src) return null;
  return (
    <img
      className={className}
      src={src}
      style={{
        ...photoStyle(frame),
        ...(frame?.x != null || frame?.y != null
          ? { '--mobile-position': photoStyle(frame).objectPosition }
          : {}),
      }}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
    />
  );
}
export function Cards({
  entries = [],
  locale,
  collection,
  quickQuote = false,
}) {
  return (
    <div className="cards">
      {entries.map(({ slug, published: item }) => (
        <article className="card" key={slug}>
          <Link
            className="card-body"
            to={publicPath(locale, collection + '/' + slug)}
          >
            {item.image && (
              <div className="card-photo">
                <MediaImage src={item.image} frame={item.frame} />
              </div>
            )}
            <div>
              <h3>{item.title}</h3>
              <span className="card-arrow">
                {locale === 'fa-IR' ? <ArrowUpLeft /> : <ArrowUpRight />}
              </span>
              {item.summary && <p>{item.summary}</p>}
            </div>
          </Link>
          {quickQuote && (
            <Link
              className="card-quote"
              to={publicPath(locale, 'quote?product=' + slug)}
            >
              {locale === 'fa-IR' ? 'استعلام قیمت' : 'Get a quote'}
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}
function highlights(entries = []) {
  const seen = new Set(),
    unique = [],
    other = [];
  for (const item of entries) {
    const image = item.published.image;
    if (!image || seen.has(image)) other.push(item);
    else {
      unique.push(item);
      seen.add(image);
    }
  }
  return [...unique, ...other].slice(0, 3);
}
function Testimonials({ entries = [], fa }) {
  const [active, setActive] = useState(0);
  if (!entries.length) return null;
  const { published } = entries[active % entries.length];
  return (
    <div className="reviews">
      <blockquote aria-live="polite">
        {published.body}
        <cite>{published.title}</cite>
      </blockquote>
      {entries.length > 1 && (
        <div dir="ltr" className="review-actions">
          <button
            type="button"
            onClick={() =>
              setActive((active + entries.length - 1) % entries.length)
            }
            aria-label={fa ? 'دیدگاه قبلی' : 'Previous review'}
          >
            <ArrowLeft size={18} />
          </button>
          <span>
            {(active % entries.length) + 1} / {entries.length}
          </span>
          <button
            type="button"
            aria-label={fa ? 'دیدگاه بعدی' : 'Next review'}
            onClick={() => setActive((active + 1) % entries.length)}
          >
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
function Block({ block, locale }) {
  const fa = locale === 'fa-IR';
  const feed = feeds[block.type];
  const result = useData(feed && contentUrl(locale, feed));
  return (
    <section className={'block block-' + block.type}>
      {block.media && block.type !== 'video' && (
        <MediaImage src={block.media} frame={block.frame} />
      )}
      <div className="section-head">
        {block.title && <h2>{block.title}</h2>}
        {['products', 'projects'].includes(block.type) && (
          <Link to={publicPath(locale, block.type)}>
            {block.type === 'products'
              ? fa
                ? 'همه محصولات'
                : 'All products'
              : fa
                ? 'همه پروژه‌ها'
                : 'All projects'}
            {fa ? <ArrowUpLeft size={18} /> : <ArrowUpRight size={18} />}
          </Link>
        )}
      </div>
      {block.body && <p className="prose-copy">{block.body}</p>}
      {block.type === 'video' && block.media && (
        <video controls preload="metadata" src={block.media} />
      )}
      {!!block.items?.length && (
        <div className="cards">
          {block.items.map((item, index) => {
            const Icon = (
              block.type === 'statistics'
                ? [CalendarDays, Factory, Headset]
                : [Zap, Settings, Wrench]
            )[index % 3];
            return (
              <div className="surface" key={index}>
                <Icon strokeWidth={1.5} />
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            );
          })}
        </div>
      )}
      {feed === 'TESTIMONIAL' ? (
        <Testimonials entries={result.data?.entries} fa={fa} />
      ) : (
        feed && (
          <Cards
            entries={highlights(result.data?.entries)}
            locale={locale}
            collection={block.type}
          />
        )
      )}
      {block.type === 'cta' && (
        <Link className="button primary" to={publicPath(locale, 'quote')}>
          {fa ? 'درخواست پیش‌فاکتور' : 'Request a quotation'}
        </Link>
      )}
      {block.type === 'contact' && (
        <Suspense fallback={null}>
          <Inquiry fa={fa} />
        </Suspense>
      )}
    </section>
  );
}
export function Blocks({ blocks = [], locale }) {
  return blocks
    .filter((block) => block.enabled)
    .map((block) => <Block key={block.id} block={block} locale={locale} />);
}
