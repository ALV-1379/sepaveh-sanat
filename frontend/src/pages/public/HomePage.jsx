import { Solutions } from './Solutions';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { useApi } from '../../app/api';
import {
  CatalogShowcase,
  EquipmentGallery,
} from '../../components/common/CatalogShowcase';
import { homePhotos } from '../../features/photos';
import { Blocks } from '../../features/Blocks';
import { contentUrl, publicPath } from '../../features/catalog';
import { HeroSlider } from './HeroSlider';
import { StoneDryingBenefits } from './StoneDryingBenefits';

export function HomePage({ data, locale, fa }) {
  data = homePhotos(data);
  const products = useApi(contentUrl(locale, 'PRODUCT'));
  const Arrow = fa ? ArrowUpLeft : ArrowUpRight;
  const slides = [
    {
      key: 'home',
      image: data.image,
      frame: data.frame,
      title: data.title,
      summary: data.summary,
      eyebrow: fa ? 'سپاوه صنعت نقش جهان' : 'Sepaveh Sanat Naghsh Jahan',
      primary: {
        href: publicPath(locale, 'products'),
        label: fa ? 'مشاهده محصولات' : 'Explore products',
      },
      secondary: {
        href: publicPath(locale, 'quote'),
        label: fa ? 'درخواست پیش‌فاکتور' : 'Request a quotation',
      },
      arrow: <Arrow size={18} />,
    },
    ...(products.data?.entries || [])
      .slice(0, 2)
      .map(({ slug, published }) => ({
        key: slug,
        image: published.image || data.image,
        frame: published.frame,
        title: published.title,
        summary: published.summary,
        eyebrow: fa ? 'راهکار منتخب سپاوه صنعت' : 'Featured Sepaveh solution',
        primary: {
          href: publicPath(locale, 'products/' + slug),
          label: fa ? 'مشاهده جزئیات' : 'View details',
        },
        secondary: {
          href: publicPath(locale, 'quote?product=' + slug),
          label: fa ? 'دریافت مشاوره' : 'Get advice',
        },
        arrow: <Arrow size={18} />,
      })),
  ];
  return (
    <>
      <HeroSlider key={locale} slides={slides} fa={fa} />
      <div id="products">
        <Solutions entries={products.data?.entries} locale={locale} fa={fa} />
      </div>
      <div className="container section home-products">
        <Blocks
          blocks={data.blocks?.filter((b) => b.type !== 'cta')}
          locale={locale}
        />
        {data.body && (
          <section className="block">
            <h2>{fa ? 'درباره سپاوه صنعت' : 'About Sepaveh Sanat'}</h2>
            <p className="prose-copy">{data.body}</p>
          </section>
        )}
        <StoneDryingBenefits fa={fa} locale={locale} />
        <CatalogShowcase fa={fa} />
        <EquipmentGallery
          fa={fa}
          photos={data.gallery}
          frames={data.galleryFrames}
        />
        <Blocks
          blocks={data.blocks?.filter((b) => b.type === 'cta')}
          locale={locale}
        />
      </div>
    </>
  );
}
