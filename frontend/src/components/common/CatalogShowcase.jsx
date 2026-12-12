import { useRef, useState } from 'react';
import { MediaImage } from '../../features/Blocks';
import {
  Download,
  X,
  Maximize2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const catalog = '/showcase/catalog-sepaveh-sanat-naghsh-jahan.pdf';

export function CatalogDownload({ fa }) {
  return (
    <a className="button primary" href={catalog} download>
      <Download size={18} aria-hidden="true" />
      {fa ? 'دانلود کاتالوگ (PDF)' : 'Download catalog (PDF)'}
    </a>
  );
}

export function CatalogShowcase({ fa }) {
  return (
    <section className="catalog-showcase">
      <img src="/showcase/catalog-cover.jpg" alt="" loading="lazy" />
      <div>
        <h2>
          {fa ? 'کاتالوگ محصولات سپاوه صنعت' : 'Sepaveh Sanat product catalog'}
        </h2>
        <p>
          {fa
            ? 'با خشک‌کن‌های سنگ، تجهیزات تهویه و نمونه‌های نصب‌شده آشنا شوید.'
            : 'Browse stone dryers, ventilation equipment, and installation examples in the Persian-language catalog.'}
        </p>
        <CatalogDownload fa={fa} />
      </div>
    </section>
  );
}

export function EquipmentGallery({ fa, photos, frames = [] }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  if (!photos?.length) return null;
  const move = (d) => setActive((i) => (i + photos.length + d) % photos.length);
  return (
    <section className="equipment-gallery">
      <h2>{fa ? 'گالری تصاویر' : 'Photo gallery'}</h2>
      <div className="equipment-photos">
        {photos.map((src, i) => (
          <button
            type="button"
            key={i}
            aria-label={(fa ? 'نمایش عکس ' : 'View photo ') + (i + 1)}
            onClick={() => {
              setActive(i);
              ref.current.showModal();
            }}
          >
            <MediaImage src={src} frame={frames[i]} />
            <Maximize2 />
          </button>
        ))}
      </div>
      <dialog
        className="lightbox"
        ref={ref}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1);
          if (e.key === 'ArrowLeft') move(-1);
        }}
      >
        <img src={photos[active]} alt="" loading="lazy" />
        <div className="actions" dir="ltr">
          <button
            type="button"
            aria-label={fa ? 'قبلی' : 'Previous'}
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <span>
            {active + 1} / {photos.length}
          </span>
          <button
            type="button"
            aria-label={fa ? 'بعدی' : 'Next'}
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
          <button
            type="button"
            aria-label={fa ? 'بستن' : 'Close'}
            onClick={() => ref.current.close()}
          >
            <X />
          </button>
        </div>
      </dialog>
    </section>
  );
}
