import { useEffect, useRef, useState } from 'react';
import { Search, X, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useApi } from '../../app/api';
import { contentUrl, publicPath } from '../../features/catalog';
import { MediaImage } from '../../features/Blocks';

export function ProductSearch({ fa, locale }) {
  const dialog = useRef(null),
    input = useRef(null);
  const [open, setOpen] = useState(false),
    [term, setTerm] = useState(''),
    [query, setQuery] = useState('');
  const navigate = useNavigate();
  const label = fa ? 'جستجوی محصولات' : 'Search products';
  const Arrow = fa ? ArrowUpLeft : ArrowUpRight;
  const search = query ? '?q=' + encodeURIComponent(query) : '';
  const results = useApi(open ? contentUrl(locale, 'PRODUCT') + search : null);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(term.trim()), 220);
    return () => clearTimeout(timer);
  }, [term]);
  function show() {
    setOpen(true);
    dialog.current.showModal();
    input.current.focus();
  }
  useEffect(() => {
    function shortcut(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        show();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  return (
    <>
      <button className="quick-search" aria-label={label} onClick={show}>
        <Search size={21} />
      </button>
      <dialog
        ref={dialog}
        className="finder"
        aria-label={label}
        onClose={() => {
          setOpen(false);
          setTerm('');
          setQuery('');
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              dialog.current.close();
              navigate(
                publicPath(locale, 'products') +
                  (term.trim() ? '?q=' + encodeURIComponent(term.trim()) : ''),
              );
            }}
          >
            <Search />
            <input
              ref={input}
              placeholder={label}
              aria-label={label}
              value={term}
              maxLength={240}
              onChange={(e) => setTerm(e.target.value)}
            />
            <button
              type="button"
              aria-label={fa ? 'بستن' : 'Close'}
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
          </form>
          <div aria-live="polite">
            {results.isError ? (
              <p>{fa ? 'خطا در دریافت محصولات' : 'Could not load products'}</p>
            ) : results.isPending || query !== term.trim() ? (
              <p>{fa ? 'در حال جستجو…' : 'Searching…'}</p>
            ) : results.data.total ? (
              results.data.entries.slice(0, 6).map(({ slug, published }) => (
                <Link
                  key={slug}
                  onClick={() => dialog.current.close()}
                  to={publicPath(locale, 'products/' + slug)}
                >
                  <MediaImage src={published.image} frame={published.frame} />
                  <strong>{published.title}</strong>
                  <Arrow size={18} />
                </Link>
              ))
            ) : (
              <p>
                {fa
                  ? 'محصولی یافت نشد. واژه کوتاه‌تری امتحان کنید.'
                  : 'No matches. Try a shorter search.'}
              </p>
            )}
          </div>
          <Link
            className="all-results"
            to={
              publicPath(locale, 'products') +
              (results.data?.total ? search : '')
            }
            onClick={() => dialog.current.close()}
          >
            {fa ? 'مشاهده فهرست محصولات' : 'View product list'}
            <Arrow size={18} />
          </Link>
        </div>
      </dialog>
    </>
  );
}
