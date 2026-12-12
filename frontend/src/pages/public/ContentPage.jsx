import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import {
  CatalogDownload,
  EquipmentGallery,
} from '../../components/common/CatalogShowcase';
import { Blocks, MediaImage } from '../../features/Blocks';
import { publicPath } from '../../features/catalog';
import { PageStatus } from './PageStatus';
import { StoneDryingBenefits } from './StoneDryingBenefits';

const Inquiry = lazy(() =>
  import('../../features/Inquiry').then((module) => ({
    default: module.Inquiry,
  })),
);

export function ContentPage({ data, locale, fa, route, slug, query }) {
  const inquiry = route === 'contact' || route === 'quote';
  const labels = fa
    ? { client: 'کارفرما', location: 'مکان', completedAt: 'تاریخ اتمام' }
    : { client: 'Client', location: 'Location', completedAt: 'Completed' };
  const details = [
    ...Object.entries(labels).flatMap(([key, label]) =>
      data[key] ? [[label, data[key]]] : [],
    ),
    ...Object.entries(data.specifications || {}),
  ];
  return (
    <section
      className={
        'container section detail' + (inquiry ? ' contact-layout' : '')
      }
    >
      <div className={inquiry ? 'contact-copy' : 'detail-copy'}>
        <div className={route === 'products' ? 'product-overview' : ''}>
          <div className="overview-copy">
            <h1>{data.title}</h1>
            {data.summary && <p className="lead">{data.summary}</p>}
            <div className="actions">
              {data.catalog && (
                <a href={data.catalog} className="button outline">
                  {fa ? 'دانلود کاتالوگ' : 'Download catalog'}
                </a>
              )}
              {route === 'products' && !data.catalog && (
                <CatalogDownload fa={fa} />
              )}
              {route === 'products' && (
                <Link
                  className="button primary"
                  to={publicPath(locale, 'quote?product=' + slug)}
                >
                  {fa ? 'درخواست پیش‌فاکتور' : 'Request a quotation'}
                </Link>
              )}
              {route === 'categories' && (
                <Link
                  className="button primary"
                  to={publicPath(locale, 'products?category=' + slug)}
                >
                  {fa ? 'مشاهده محصولات' : 'View products'}
                </Link>
              )}
            </div>
          </div>
          {route === 'products' && data.image ? (
            <EquipmentGallery
              featured
              fa={fa}
              photos={[data.image, ...(data.gallery || [])]}
              frames={[data.frame, ...(data.galleryFrames || [])]}
            />
          ) : (
            <MediaImage
              src={data.image}
              frame={data.frame}
              className="detail-image"
              eager
            />
          )}
        </div>
        {route === 'products' && data.body && (
          <h2>{fa ? 'معرفی محصول' : 'Product overview'}</h2>
        )}
        <p className="prose-copy">{data.body}</p>
        {!!details.length && (
          <dl>
            {details.map(([key, val]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
        )}
        {data.video && <video src={data.video} controls preload="metadata" />}
        {!(route === 'products' && data.image) && data.gallery?.length > 0 && (
          <EquipmentGallery
            fa={fa}
            photos={data.gallery}
            frames={data.galleryFrames}
          />
        )}{' '}
        {!!data.related?.length && (
          <ul>
            {data.related.map((item) => (
              <li key={item}>
                <Link to={publicPath(locale, 'products/' + item)}>{item}</Link>
              </li>
            ))}
          </ul>
        )}
        {route === 'products' &&
          [
            'indirect-stone-dryer',
            'slab-dryer',
            'block-dryer',
            'production-line-dryer',
          ].includes(slug) && (
            <StoneDryingBenefits fa={fa} locale={locale} product={slug} />
          )}
        <Blocks blocks={data.blocks} locale={locale} />
        {inquiry && !data.image && (
          <img
            className="detail-image"
            src="/showcase/IMG_2476.webp"
            alt=""
            style={{ objectFit: 'cover' }}
          />
        )}
      </div>
      {inquiry && (
        <Suspense fallback={<PageStatus fa={fa} />}>
          <Inquiry
            fa={fa}
            quote={route === 'quote'}
            product={query.get('product')}
          />
        </Suspense>
      )}
    </section>
  );
}
