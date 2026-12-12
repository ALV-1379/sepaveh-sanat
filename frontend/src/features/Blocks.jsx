import { photoStyle } from './photos';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Factory,
  Headset,
  CalendarDays,
  Settings,
  Zap,
  Wrench,
} from 'lucide-react';
import { lazy, Suspense } from 'react';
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
export function Cards({ entries = [], locale, collection }) {
  return (
    <div className="cards">
      {entries.map(({ slug, published: item }) => (
        <Link
          className="card"
          to={publicPath(locale, collection + '/' + slug)}
          key={slug}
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
      ))}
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
      {feed === 'TESTIMONIAL'
        ? result.data?.entries.map(({ slug, published }) => (
            <blockquote key={slug}>
              {published.body}
              <cite>{published.title}</cite>
            </blockquote>
          ))
        : feed && (
            <Cards
              entries={result.data?.entries.slice(0, 3)}
              locale={locale}
              collection={block.type}
            />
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
