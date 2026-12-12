import {
  Plus,
  Search,
  Image,
  Inbox,
  Boxes,
  FilePenLine,
  ArrowUpLeft,
  Trash2,
} from 'lucide-react';
import { homePhotos } from '../features/photos';
import { useState } from 'react';
import { quoteChannels } from '../features/quoteChannels';
import { Link, Route, Routes, useSearchParams } from 'react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, useData } from '../app/api';
import { Analytics } from '../features/Analytics';
import { Editor } from '../features/Editor';
import { Panel, QueryState } from './Panel';

const sections = {
  PAGE: 'صفحات',
  PRODUCT: 'محصولات',
  PRODUCT_CATEGORY: 'دسته‌بندی محصولات',
  PROJECT: 'پروژه‌ها',
  PROJECT_CATEGORY: 'دسته‌بندی پروژه‌ها',
  ARTICLE: 'اخبار و مقالات',
  CERTIFICATE: 'گواهینامه‌ها',
  TESTIMONIAL: 'دیدگاه مشتریان',
  MENU: 'منوهای ناوبری',
  BANNER: 'بنرها',
  SETTINGS: 'ظاهر سایت',
};
const contentPath = (type) => '/admin/content/' + type;
const links = [
  ['/admin', 'داشبورد'],
  ...Object.entries(sections).map(([type, label]) => [
    contentPath(type),
    label,
  ]),
  ['/admin/media', 'کتابخانه رسانه'],
  ['/admin/inquiries', 'پیام‌ها و درخواست‌ها'],
  ['/admin/analytics', 'آمار بازدید'],
];
function Content({ type }) {
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(''),
    [language, setLanguage] = useState(''),
    [notice, setNotice] = useState('');
  const [page, setPage] = useState(1);
  function setEditing(entry) {
    setParams(entry ? { edit: entry === true ? 'new' : entry.id } : {});
    window.scrollTo(0, 0);
    setNotice('');
  }
  const root = '/admin/content?type=' + type;
  const path = root + (page > 1 ? '&page=' + page : '');
  const query = useData(path);
  const editing =
    params.get('edit') === 'new' ||
    query.data?.find((e) => e.id === params.get('edit'));
  const cache = useQueryClient();
  const update = useMutation({
    mutationFn: ({ id, action }) =>
      action === 'publish'
        ? api.post('/admin/content/' + id + '/publish')
        : api.delete('/admin/content/' + id),
    onSuccess: (_, { action }) => {
      setNotice(action === 'publish' ? 'تغییرات منتشر شد.' : 'مورد حذف شد.');
      cache.invalidateQueries({ queryKey: [path] });
      cache.invalidateQueries({ queryKey: ['/admin/content'] });
      cache.invalidateQueries({
        predicate: (q) => q.queryKey[0]?.startsWith('/public/'),
      });
    },
  });
  return (
    <>
      <h1>{sections[type]}</h1>
      {editing ? (
        <Editor
          key={editing.id || 'new'}
          entry={editing === true ? undefined : editing}
          type={type}
          close={(saved) => {
            setEditing(false);
            if (saved) {
              setNotice(
                'پیش‌نویس ذخیره شد. برای نمایش روی سایت آن را منتشر کنید.',
              );
              cache.invalidateQueries({ queryKey: ['/admin/content'] });
              setPage(1);
              setLanguage('');
              setTerm('');
              cache.invalidateQueries({
                predicate: (q) => q.queryKey[0]?.startsWith(root),
              });
            }
          }}
        />
      ) : (
        <>
          <div className="actions filters">
            <label className="search">
              <Search size={18} />
              <input
                aria-label="جستجو در این صفحه"
                placeholder="جستجوی عنوان یا شناسه در این صفحه"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              />
            </label>
            <select
              aria-label="فیلتر زبان"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="">همه زبان‌ها</option>
              <option value="fa-IR">فارسی</option>
              <option value="en-US">انگلیسی</option>
            </select>
            <button className="button primary" onClick={() => setEditing(true)}>
              <Plus size={18} />
              افزودن مورد جدید
            </button>
          </div>
          {notice && <p role="status">{notice}</p>}
          {update.isError && <p role="alert">ذخیره تغییرات انجام نشد.</p>}
          <QueryState query={query}>
            {(all) => {
              const entries = all.filter(
                (e) =>
                  (!language || e.locale === language) &&
                  (e.draft.title + ' ' + e.slug)
                    .toLowerCase()
                    .includes(term.trim().toLowerCase()),
              );
              return (
                <>
                  {entries.length ? (
                    <ul className="admin-list records">
                      {entries.map((entry) => (
                        <li className="surface" key={entry.id}>
                          <div className="entry-name">
                            {entry.draft.image ? (
                              <img
                                src={
                                  (entry.slug === 'home' && type === 'PAGE'
                                    ? homePhotos(entry.draft)
                                    : entry.draft
                                  ).image
                                }
                                alt=""
                              />
                            ) : (
                              <FilePenLine />
                            )}
                            <div>
                              <strong dir="auto">{entry.draft.title}</strong>
                              <small>
                                {entry.locale === 'fa-IR' ? 'فارسی' : 'انگلیسی'}{' '}
                                · {entry.slug}
                              </small>
                            </div>
                          </div>
                          <span
                            className={
                              'badge ' + (entry.publishedAt ? 'published' : '')
                            }
                          >
                            {!entry.publishedAt
                              ? 'پیش‌نویس'
                              : JSON.stringify(entry.draft) ===
                                  JSON.stringify(entry.published)
                                ? 'منتشرشده'
                                : 'تغییرات منتشرنشده'}
                          </span>
                          <button
                            className="button outline"
                            onClick={() => setEditing(entry)}
                          >
                            ویرایش
                          </button>
                          <button
                            className="button primary"
                            disabled={update.isPending}
                            onClick={() =>
                              update.mutate({ id: entry.id, action: 'publish' })
                            }
                          >
                            انتشار پیش‌نویس
                          </button>
                          <button
                            aria-label="حذف"
                            className="danger"
                            disabled={update.isPending}
                            onClick={() => {
                              if (
                                window.confirm(
                                  'این مورد و نسخه منتشرشده آن حذف شود؟',
                                )
                              )
                                update.mutate({
                                  id: entry.id,
                                  action: 'delete',
                                });
                            }}
                          >
                            <Trash2 size={18} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>موردی پیدا نشد.</p>
                  )}
                  <div className="actions">
                    {page > 1 && (
                      <button onClick={() => setPage(page - 1)}>قبلی</button>
                    )}
                    {all.length === 50 && (
                      <button onClick={() => setPage(page + 1)}>بعدی</button>
                    )}
                  </div>
                </>
              );
            }}
          </QueryState>
        </>
      )}
    </>
  );
}
function Media() {
  const path = '/admin/media';
  const query = useData(path);
  const cache = useQueryClient();
  const upload = useMutation({
    mutationFn: (body) => api.post(path, body),
    onSuccess: () => cache.invalidateQueries({ queryKey: [path] }),
  });
  return (
    <>
      <h1>کتابخانه رسانه</h1>
      <form
        className="form surface"
        onSubmit={(event) => {
          event.preventDefault();
          upload.mutate(new FormData(event.currentTarget));
        }}
      >
        <label>
          فایل
          <input
            type="file"
            name="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf"
            required
          />
        </label>
        <label>
          <span>
            <input type="checkbox" name="public" value="true" /> نمایش در صفحات
            عمومی
          </span>
        </label>
        <button className="button primary" disabled={upload.isPending}>
          {upload.isPending ? 'در حال بارگذاری…' : 'بارگذاری'}
        </button>
        {upload.isSuccess && <p role="status">فایل با موفقیت بارگذاری شد.</p>}
        {upload.isError && (
          <p role="alert">
            بارگذاری ناموفق بود. فرمت و حجم فایل را بررسی کنید.
          </p>
        )}
      </form>
      <QueryState query={query}>
        {(items) => (
          <ul className="admin-list media-library">
            {items.map(({ id, name, mime, isPublic }) => (
              <li className="surface" key={id}>
                {mime.startsWith('image/') && (
                  <img
                    width="80"
                    loading="lazy"
                    src={'/api/admin/media/' + id + '/thumbnail'}
                    alt=""
                  />
                )}
                <a href={'/api/admin/media/' + id}>{name}</a>
                <small>{isPublic ? 'عمومی' : 'خصوصی'}</small>
                {isPublic && <code dir="ltr">{'/api/public/media/' + id}</code>}
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </>
  );
}
function Inquiries() {
  const path = '/admin/inquiries';
  const query = useData(path);
  const cache = useQueryClient();
  const change = useMutation({
    mutationFn: ({ id, read }) => api.patch(path + '/' + id, { read }),
    onSuccess: () => cache.invalidateQueries({ queryKey: [path] }),
  });
  return (
    <>
      <h1>پیام‌ها و درخواست‌های قیمت</h1>
      {change.isError && <p role="alert">به‌روزرسانی پیام انجام نشد.</p>}
      <QueryState query={query}>
        {(items) =>
          items.length ? (
            <div className="admin-list">
              {items.map(
                ({
                  id,
                  name,
                  email,
                  message,
                  kind,
                  product,
                  read,
                  address,
                  phone,
                  channel,
                }) => (
                  <article className="surface" key={id}>
                    <h2>
                      {kind === 'QUOTE' ? 'درخواست قیمت' : 'پیام تماس'} · {name}
                    </h2>
                    <p dir="auto">
                      {email}
                      {product && ' · ' + product}
                    </p>
                    <p className="prose-copy">{message}</p>
                    {kind === 'QUOTE' && (address || phone || channel) && (
                      <dl className="quote-details">
                        {address && (
                          <div>
                            <dt>آدرس</dt>
                            <dd dir="auto">{address}</dd>
                          </div>
                        )}
                        {phone && (
                          <div>
                            <dt>تلفن</dt>
                            <dd>
                              <a href={`tel:${phone}`} dir="ltr">
                                {phone}
                              </a>
                            </dd>
                          </div>
                        )}
                        {channel && (
                          <div>
                            <dt>روش پیگیری</dt>
                            <dd>{quoteChannels[channel]?.[0]}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                    <button
                      className="button outline"
                      disabled={change.isPending}
                      onClick={() => change.mutate({ id, read: !read })}
                    >
                      {read
                        ? 'نشانه‌گذاری به‌عنوان خوانده‌نشده'
                        : 'نشانه‌گذاری به‌عنوان خوانده‌شده'}
                    </button>
                  </article>
                ),
              )}
            </div>
          ) : (
            <p>هنوز پیامی دریافت نشده است.</p>
          )
        }
      </QueryState>
    </>
  );
}
function Dashboard() {
  const pages = useData('/admin/content?type=PAGE');
  const latest = useData('/admin/content');
  const messages = useData('/admin/inquiries');
  const home = pages.data?.find(
    (p) => p.locale === 'fa-IR' && p.slug === 'home',
  );
  return (
    <>
      <h1>داشبورد مدیریت محتوا</h1>
      <section className="welcome">
        <div>
          <p>سپاوه صنعت نقش جهان</p>
          <h2>مدیریت صفحه اصلی</h2>
          <Link
            className="button primary"
            to={contentPath('PAGE') + (home ? '?edit=' + home.id : '')}
          >
            ویرایش صفحه اصلی <ArrowUpLeft size={18} />
          </Link>
        </div>
      </section>
      <div className="cards shortcuts">
        {[
          [Boxes, 'مدیریت محصولات', contentPath('PRODUCT')],
          [Image, 'کتابخانه رسانه', '/admin/media'],
          [Inbox, 'پیام‌ها و درخواست‌ها', '/admin/inquiries'],
        ].map(([Icon, label, path]) => (
          <Link className="surface" key={path} to={path}>
            <Icon />
            {label}
            {Icon === Inbox && messages.data && (
              <small>
                {messages.data.filter((m) => !m.read).length} خوانده‌نشده
              </small>
            )}
          </Link>
        ))}
      </div>
      <h2>آخرین ویرایش‌ها</h2>
      <QueryState query={latest}>
        {(entries) => (
          <ul className="admin-list">
            {entries.slice(0, 6).map((e) => (
              <li key={e.id}>
                <Link
                  className="surface recent"
                  to={contentPath(e.type) + '?edit=' + e.id}
                >
                  <FilePenLine size={18} />
                  <strong dir="auto">{e.draft.title}</strong>
                  <span>
                    {sections[e.type]} ·{' '}
                    {e.locale === 'fa-IR' ? 'فارسی' : 'انگلیسی'}
                  </span>
                  <ArrowUpLeft size={18} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </>
  );
}
export function AdminPanel() {
  return (
    <Panel links={links}>
      <Routes>
        <Route index element={<Dashboard />} />
        {Object.keys(sections).map((type) => (
          <Route
            key={type}
            path={'content/' + type}
            element={<Content key={type} type={type} />}
          />
        ))}
        <Route path="media" element={<Media />} />
        <Route path="inquiries" element={<Inquiries />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="*" element={<p>صفحه موردنظر در پنل مدیریت پیدا نشد.</p>} />
      </Routes>
    </Panel>
  );
}
