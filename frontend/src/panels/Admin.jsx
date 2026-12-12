import {
  Plus,
  Factory,
  Clock3,
  MessagesSquare,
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
  const edit = params.get('edit');
  const filters = new URLSearchParams();
  if (edit && edit !== 'new') filters.set('id', edit);
  else {
    if (page > 1) filters.set('page', page);
    if (language) filters.set('locale', language);
    if (term.trim()) filters.set('q', term.trim());
  }
  const path = root + (filters.size ? '&' + filters : '');
  const query = useData(path);
  const editing = edit === 'new' || query.data?.find((e) => e.id === edit);
  const cache = useQueryClient();
  const update = useMutation({
    mutationFn: ({ id, action }) =>
      action === 'publish'
        ? api.post('/admin/content/' + id + '/publish')
        : api.delete('/admin/content/' + id),
    onSuccess: (_, { action }) => {
      setNotice(action === 'publish' ? 'تغییرات منتشر شد.' : 'مورد حذف شد.');
      cache.invalidateQueries({
        predicate: (q) =>
          q.queryKey[0]?.startsWith('/admin/content') ||
          q.queryKey[0] === '/admin/overview',
      });

      cache.invalidateQueries({
        predicate: (q) => q.queryKey[0]?.startsWith('/public/'),
      });
    },
  });
  return (
    <>
      <h1>{sections[type]}</h1>
      {edit && !editing ? (
        <QueryState query={query}>
          {() => (
            <button
              className="button outline"
              onClick={() => setEditing(false)}
            >
              مورد پیدا نشد. بازگشت به فهرست
            </button>
          )}
        </QueryState>
      ) : editing ? (
        <Editor
          key={editing.id || 'new'}
          entry={editing === true ? undefined : editing}
          type={type}
          close={() => setEditing(false)}
          initialNotice={notice}
          created={(id, message) => {
            setNotice(message);
            setParams({ edit: id }, { replace: true });
          }}
        />
      ) : (
        <>
          <div className="actions filters">
            <label className="search">
              <Search size={18} />
              <input
                aria-label="جستجوی محتوا"
                placeholder="جستجوی عنوان یا شناسه…"
                value={term}
                maxLength={240}
                type="search"
                onChange={(e) => {
                  setTerm(e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <select
              aria-label="فیلتر زبان"
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setPage(1);
              }}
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
            {(entries) => {
              return (
                <>
                  {entries.length ? (
                    <ul className="admin-list records">
                      {entries.map((entry) => (
                        <li className="surface" key={entry.id}>
                          <button
                            className="entry-name"
                            onClick={() => setEditing(entry)}
                          >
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
                          </button>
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
                          {(!entry.publishedAt ||
                            JSON.stringify(entry.draft) !==
                              JSON.stringify(entry.published)) && (
                            <button
                              className="button primary"
                              disabled={update.isPending}
                              onClick={() =>
                                update.mutate({
                                  id: entry.id,
                                  action: 'publish',
                                })
                              }
                            >
                              انتشار پیش‌نویس
                            </button>
                          )}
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
                    {entries.length === 50 && (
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
    onSuccess: () =>
      cache.invalidateQueries({
        predicate: (q) => [path, '/admin/overview'].includes(q.queryKey[0]),
      }),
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
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') || 1);
  const filter = params.get('unread') ? 'unread' : params.get('kind') || '';
  const path = '/admin/inquiries';
  const query = useData(path + '?' + params);
  const cache = useQueryClient();
  const change = useMutation({
    mutationFn: ({ id, read }) => api.patch(path + '/' + id, { read }),
    onSuccess: () =>
      cache.invalidateQueries({
        predicate: (q) =>
          q.queryKey[0]?.startsWith(path) ||
          q.queryKey[0] === '/admin/overview',
      }),
  });
  return (
    <>
      <h1>پیام‌ها و درخواست‌های قیمت</h1>
      <div className="tabs inbox-tabs">
        {[
          ['', 'همه'],
          ['unread', 'خوانده‌نشده'],
          ['QUOTE', 'پیش‌فاکتور'],
          ['CONTACT', 'تماس'],
        ].map(([value, label]) => (
          <button
            key={value}
            aria-pressed={filter === value}
            onClick={() =>
              setParams(
                value === 'unread'
                  ? { unread: '1' }
                  : value
                    ? { kind: value }
                    : {},
              )
            }
          >
            {label}
          </button>
        ))}
      </div>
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
                  <article
                    className={read ? 'surface' : 'surface unread'}
                    key={id}
                  >
                    <h2>
                      {kind === 'QUOTE' ? 'درخواست قیمت' : 'پیام تماس'} · {name}
                    </h2>
                    <p dir="auto">
                      {email && <a href={'mailto:' + email}>{email}</a>}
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
      <div className="actions">
        {page > 1 && (
          <button
            onClick={() => {
              params.set('page', page - 1);
              setParams(params);
            }}
          >
            صفحه قبل
          </button>
        )}
        {query.data?.length === 50 && (
          <button
            onClick={() => {
              params.set('page', page + 1);
              setParams(params);
            }}
          >
            صفحه بعد
          </button>
        )}
      </div>
    </>
  );
}
function Dashboard() {
  const overview = useData('/admin/overview');
  const latest = useData('/admin/content');
  const messages = useData('/admin/inquiries?unread=1');
  const [drafts, setDrafts] = useState(false);
  const [lang, setLang] = useState('fa-IR');
  const home = useData('/admin/content?type=PAGE&slug=home&locale=' + lang);
  const page = home.data?.[0];
  const stats = overview.data;
  return (
    <div className="desk">
      <div className="desk-title">
        <h1>داشبورد مدیریت محتوا</h1>
        <Link
          className="button primary"
          to={contentPath('PRODUCT') + '?edit=new'}
        >
          <Plus size={18} />
          محصول جدید
        </Link>
      </div>
      <div className="desk-metrics">
        {[
          [
            Inbox,
            'پیام خوانده‌نشده',
            '/admin/inquiries?unread=1',
            stats?.unread,
          ],
          [
            Boxes,
            'محصول فارسی منتشرشده',
            contentPath('PRODUCT'),
            stats?.products,
          ],
          [
            Factory,
            'پروژه فارسی منتشرشده',
            contentPath('PROJECT'),
            stats?.projects,
          ],
          [Image, 'فایل رسانه‌ای', '/admin/media', stats?.media],
        ].map(([Icon, label, to, n]) => (
          <Link className="surface" key={to} to={to}>
            <Icon />
            <strong>{n?.toLocaleString('fa-IR') ?? '—'}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <div className="desk-columns">
        <section className="surface changes">
          <div className="tabs">
            <button aria-pressed={!drafts} onClick={() => setDrafts(false)}>
              <Clock3 size={18} />
              آخرین ویرایش‌ها
            </button>
            <button aria-pressed={drafts} onClick={() => setDrafts(true)}>
              پیش‌نویس‌های جدید
            </button>
          </div>
          <QueryState query={drafts ? overview : latest}>
            {(data) =>
              (drafts ? data.drafts : data).length ? (
                <ul>
                  {(drafts ? data.drafts : data).slice(0, 6).map((e) => (
                    <li key={e.id}>
                      <Link
                        className="recent"
                        to={contentPath(e.type) + '?edit=' + e.id}
                      >
                        {e.draft.image ? (
                          <img
                            src={
                              (e.type === 'PAGE' && e.slug === 'home'
                                ? homePhotos(e.draft)
                                : e.draft
                              ).image
                            }
                            alt=""
                          />
                        ) : (
                          <FilePenLine size={20} />
                        )}
                        <div>
                          <strong dir="auto">{e.draft.title}</strong>
                          <small>
                            {sections[e.type]} ·{' '}
                            {e.locale === 'fa-IR' ? 'فارسی' : 'انگلیسی'}
                          </small>
                        </div>
                        <time dateTime={e.updatedAt}>
                          {new Date(e.updatedAt).toLocaleDateString('fa-IR', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </time>
                        <ArrowUpLeft size={17} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>پیش‌نویس جدیدی ندارید.</p>
              )
            }
          </QueryState>
        </section>
        <div className="desk-side">
          <section className="welcome">
            <h2>مدیریت صفحه اصلی</h2>
            <div className="actions">
              {['fa-IR', 'en-US'].map((l) => (
                <button
                  aria-pressed={lang === l}
                  key={l}
                  onClick={() => setLang(l)}
                >
                  {l === 'fa-IR' ? 'فارسی' : 'English'}
                </button>
              ))}
            </div>
            <Link
              className="button primary"
              to={contentPath('PAGE') + (page ? '?edit=' + page.id : '')}
            >
              ویرایش صفحه اصلی <ArrowUpLeft size={16} />
            </Link>
          </section>
          <section className="surface new-mail">
            <h2>
              <MessagesSquare size={19} />
              پیام‌های تازه
            </h2>
            <QueryState query={messages}>
              {(items) =>
                items.length ? (
                  items.slice(0, 3).map((item) => (
                    <Link key={item.id} to="/admin/inquiries?unread=1">
                      <strong>{item.name}</strong>
                      <small>
                        {item.kind === 'QUOTE' ? 'درخواست قیمت' : 'تماس'}
                      </small>
                    </Link>
                  ))
                ) : (
                  <p>پیام خوانده‌نشده ندارید.</p>
                )
              }
            </QueryState>
            <Link to="/admin/inquiries">
              همه پیام‌ها <ArrowUpLeft size={16} />
            </Link>
          </section>
        </div>
      </div>
    </div>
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
