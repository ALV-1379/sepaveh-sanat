import { CatalogDownload } from '../../components/common/CatalogShowcase';
import { useEffect, useState, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Play, Pause } from 'lucide-react';
import { Link } from 'react-router';
import { MediaImage } from '../../features/Blocks';

export function HeroSlider({ slides, fa }) {
  const [active, setActive] = useState(0);
  const start = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing || slides.length < 2) return undefined;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % slides.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, [playing, slides.length]);
  useEffect(() => setActive(0), [slides.length]);
  const move = (step) =>
    setActive((current) => (current + step + slides.length) % slides.length);
  return (
    <section
      className="hero-slider"
      onTouchStart={(e) => {
        start.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const x = e.changedTouches[0].clientX - start.current.clientX;
        const y = e.changedTouches[0].clientY - start.current.clientY;
        if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.5) {
          setPlaying(false);
          move(x < 0 ? 1 : -1);
        }
        start.current = null;
      }}
      onFocus={(e) => {
        if (!e.target.closest('.play')) setPlaying(false);
      }}
      aria-roledescription="carousel"
      aria-label={fa ? 'اسلایدر معرفی' : 'Featured slider'}
    >
      {slides.map((slide, index) => (
        <article
          className={'hero-slide ' + (active === index ? 'active' : '')}
          inert={active !== index}
          aria-hidden={active !== index}
          key={slide.key}
        >
          <MediaImage
            src={slide.image}
            frame={slide.frame}
            eager={index === 0}
            className="hero-image"
          />
          <div className="container hero-inner">
            <div className="hero-mark">
              <span />
              {slide.eyebrow}
            </div>
            <h1>
              {slide.title.split('\n').map((line, i) => (
                <span key={i}>{line}</span>
              ))}
            </h1>
            <p>{slide.summary}</p>
            <div className="actions">
              <Link to={slide.primary.href} className="button primary">
                {slide.primary.label} {slide.arrow}
              </Link>
              {index === 0 ? (
                <CatalogDownload fa={fa} />
              ) : (
                <Link to={slide.secondary.href} className="button outline">
                  {slide.secondary.label}
                </Link>
              )}
            </div>
          </div>
        </article>
      ))}
      <div className="container hero-end">
        <a href="#products" className="scroll-indicator">
          <ArrowDown size={17} />
          {fa ? 'بیشتر ببینید' : 'Discover more'}
        </a>
        {slides.length > 1 && (
          <div className="slider-controls" dir="ltr">
            <button
              aria-label={fa ? 'اسلاید قبلی' : 'Previous slide'}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label={fa ? 'اسلاید بعدی' : 'Next slide'}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
            <strong>{String(active + 1).padStart(2, '0')}</strong>
            <div className="slider-dots">
              {slides.map((slide, i) => (
                <button
                  key={slide.key}
                  onClick={() => setActive(i)}
                  aria-label={(fa ? 'اسلاید ' : 'Slide ') + (i + 1)}
                  aria-current={active === i}
                />
              ))}
            </div>
            <span>{String(slides.length).padStart(2, '0')}</span>
            <button
              className="play"
              onClick={() => setPlaying(!playing)}
              aria-label={
                playing ? (fa ? 'توقف' : 'Pause') : fa ? 'پخش' : 'Play'
              }
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
