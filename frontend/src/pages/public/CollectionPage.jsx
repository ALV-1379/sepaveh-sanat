import { useState } from 'react';
import { LayoutGrid, List, Search, SearchX } from 'lucide-react';
import { Link } from 'react-router';
import { useApi } from '../../app/api';
import { CatalogShowcase } from '../../components/common/CatalogShowcase';
import { Cards } from '../../features/Blocks';
import { collections, contentUrl, publicPath } from '../../features/catalog';
import { PageStatus } from './PageStatus';

export function CollectionPage({ locale, fa, collection, query, setQuery }) {
  const [type, en, persian] = collections[collection];
  const [list, setList] = useState(false);
  const isProducts = collection === 'products';
  const page = Number(query.get('page') || 1);
  const result = useApi(contentUrl(locale, type) + '?' + query, {
    placeholderData: (previous) => previous,
  });
  const categories = useApi(
    collection === 'products' ? contentUrl(locale, 'PRODUCT_CATEGORY') : null,
  );
  function filter(key, value) {
    const next = new URLSearchParams(query);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setQuery(next, { replace: key === 'q' });
    if (key === 'page') window.scrollTo(0, 0);
  }
  return (
    <section
      className={'container section collection ' + (list ? 'list-view' : '')}
    >
      <div className="collection-bar">
        <h1>{fa ? persian : en}</h1>

        <div className="switch-view">
          {[
            [false, LayoutGrid, fa ? 'شبکه‌ای' : 'Grid'],
            [true, List, fa ? 'فهرستی' : 'List'],
          ].map(([value, Icon, title]) => (
            <button
              key={title}
              aria-label={title}
              aria-pressed={list === value}
              onClick={() => setList(value)}
            >
              <Icon size={20} />
            </button>
          ))}
        </div>
      </div>
      {isProducts && (
        <div className="actions filters">
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              maxLength={240}
              value={query.get('q') || ''}
              onChange={(e) => filter('q', e.target.value)}
              placeholder={fa ? 'جستجوی نام محصول…' : 'Search products'}
              aria-label={fa ? 'جستجو' : 'Search products'}
            />
          </label>
          <select
            value={query.get('category') || ''}
            onChange={(e) => filter('category', e.target.value)}
            aria-label={fa ? 'دسته‌بندی' : 'Category'}
          >
            <option value="">{fa ? 'همه دسته‌ها' : 'All categories'}</option>
            {categories.data?.entries.map(({ slug, published }) => (
              <option key={slug} value={slug}>
                {published.title}
              </option>
            ))}
          </select>
          <Link to={publicPath(locale, 'categories')}>
            {fa ? 'دسته‌بندی‌ها' : 'Browse categories'}
          </Link>
        </div>
      )}
      <div className="result-meta" aria-live="polite">
        {result.data && (
          <span>
            {result.isFetching
              ? fa
                ? 'در حال جستجو…'
                : 'Searching…'
              : result.data.total.toLocaleString(locale) +
                (fa ? ' نتیجه' : ' results')}
          </span>
        )}
        {query.size > 0 && (
          <button onClick={() => setQuery({})}>
            {fa ? 'پاک کردن فیلترها' : 'Clear filters'}
          </button>
        )}
      </div>
      {result.isPending || result.isError ? (
        <PageStatus fa={fa} error={result.isError} />
      ) : result.data.entries.length ? (
        <Cards
          quickQuote={isProducts}
          entries={result.data.entries}
          locale={locale}
          collection={collection}
        />
      ) : (
        <div className="empty">
          <SearchX />
          <h2>{fa ? 'نتیجه‌ای پیدا نشد' : 'No results'}</h2>
          <p>
            {fa
              ? 'نام کوتاه‌تری جستجو کنید یا فیلترها را بردارید.'
              : 'Try a shorter search or clear the filters.'}
          </p>
        </div>
      )}
      <div className="actions pagination">
        {page > 1 && (
          <button
            className="button outline"
            onClick={() => filter('page', page - 1)}
          >
            {fa ? 'قبلی' : 'Previous'}
          </button>
        )}
        {result.data?.total > page * 12 && (
          <button
            className="button outline"
            onClick={() => filter('page', page + 1)}
          >
            {fa ? 'بعدی' : 'Next'}
          </button>
        )}
      </div>
      {collection === 'products' && <CatalogShowcase fa={fa} />}
    </section>
  );
}
