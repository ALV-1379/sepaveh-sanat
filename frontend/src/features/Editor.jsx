import { PhotoEditor, Framing } from './PhotoEditor';
import { reorder, homePhotos } from './photos';
import { HomePage } from '../pages/public/HomePage';
import { EquipmentGallery } from '../components/common/CatalogShowcase';
import { useBlocker } from 'react-router';
import { Check, Eye, Save, Send, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, useData } from '../app/api';
import { Blocks, blockTypes, MediaImage } from './Blocks';

const textFields = {
  summary: 'خلاصه',
  body: 'متن',
  category: 'شناسه دسته‌بندی',
  parent: 'شناسه دسته‌بندی والد',
  client: 'کارفرما',
  location: 'محل اجرا',
  completedAt: 'تاریخ تکمیل',
  seoTitle: 'عنوان سئو',
  seoDescription: 'توضیحات سئو',
  accent: 'رنگ اصلی (#RRGGBB)',
};
const lists = {
  related: 'شناسه محصولات مرتبط (هر سطر یک شناسه)',
};
const typeLabels = {
  hero: 'بخش قهرمان',
  'image-text': 'تصویر و متن',
  video: 'ویدئو',
  products: 'محصولات',
  projects: 'پروژه‌ها',
  statistics: 'آمار',
  testimonials: 'دیدگاه مشتریان',
  certificates: 'گواهینامه‌ها',
  cta: 'دعوت به اقدام',
  contact: 'فرم تماس',
  features: 'ویژگی‌ها',
  'rich-text': 'متن کامل',
};
function AssetPicker({ label, value, onChange, media = [], accept }) {
  return (
    <label>
      {label}
      <select
        value={value || ''}
        onChange={(event) => onChange(event.target.value || undefined)}
      >
        <option value="">بدون انتخاب</option>
        {value &&
          !media.some((item) => '/api/public/media/' + item.id === value) && (
            <option value={value}>{value}</option>
          )}
        {media
          .filter((item) => item.isPublic && item.mime.startsWith(accept))
          .map(({ id, name }) => (
            <option key={id} value={'/api/public/media/' + id}>
              {name}
            </option>
          ))}
      </select>
    </label>
  );
}
function Builder({ blocks, update, media }) {
  const [type, setType] = useState('hero');
  const [drag, setDrag] = useState(-1);
  function change(id, key, value) {
    update(
      blocks.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    );
  }
  return (
    <fieldset className="surface">
      <legend>بخش‌های صفحه</legend>
      {blocks.map((block, index) => (
        <article
          className="surface"
          key={block.id}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            update(reorder(blocks, drag, index));
            setDrag(-1);
          }}
        >
          <div className="actions">
            <strong
              draggable
              onDragStart={(event) => {
                setDrag(index);
                event.dataTransfer.setData('text/plain', block.id);
              }}
              onDragEnd={() => setDrag(-1)}
            >
              {typeLabels[block.type] || block.type}
            </strong>
            <button
              type="button"
              onClick={() => update(reorder(blocks, index, index - 1))}
              disabled={!index}
            >
              انتقال به بالا
            </button>
            <button
              type="button"
              onClick={() => update(reorder(blocks, index, index + 1))}
              disabled={index === blocks.length - 1}
            >
              انتقال به پایین
            </button>
            <button
              type="button"
              onClick={() =>
                update([
                  ...blocks.slice(0, index + 1),
                  { ...block, id: crypto.randomUUID() },
                  ...blocks.slice(index + 1),
                ])
              }
            >
              تکثیر
            </button>
            <button
              type="button"
              onClick={() =>
                update(blocks.filter((item) => item.id !== block.id))
              }
            >
              حذف
            </button>
            <label>
              <span>
                <input
                  type="checkbox"
                  checked={block.enabled}
                  onChange={(event) =>
                    change(block.id, 'enabled', event.target.checked)
                  }
                />{' '}
                قابل نمایش
              </span>
            </label>
          </div>
          <label>
            عنوان
            <input
              value={block.title || ''}
              onChange={(event) =>
                change(block.id, 'title', event.target.value)
              }
            />
          </label>
          <label>
            متن
            <textarea
              rows="3"
              value={block.body || ''}
              onChange={(event) => change(block.id, 'body', event.target.value)}
            />
          </label>
          <AssetPicker
            label="رسانه"
            value={block.media}
            media={media}
            accept={block.type === 'video' ? 'video/' : 'image/'}
            onChange={(value) => change(block.id, 'media', value)}
          />
          {block.media && block.type !== 'video' && (
            <Framing
              src={block.media}
              frame={block.frame}
              change={(value) => change(block.id, 'frame', value)}
            />
          )}
          {['statistics', 'features'].includes(block.type) && (
            <>
              {(block.items || []).map((item, itemIndex) => (
                <div className="actions" key={itemIndex}>
                  {['title', 'body'].map((key) => (
                    <label key={key}>
                      {key === 'title' ? 'عنوان' : 'توضیح'}
                      <input
                        value={item[key]}
                        onChange={(event) =>
                          change(
                            block.id,
                            'items',
                            block.items.map((entry, position) =>
                              position === itemIndex
                                ? { ...entry, [key]: event.target.value }
                                : entry,
                            ),
                          )
                        }
                      />
                    </label>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      change(
                        block.id,
                        'items',
                        block.items.filter(
                          (_, position) => position !== itemIndex,
                        ),
                      )
                    }
                  >
                    حذف مورد
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  change(block.id, 'items', [
                    ...(block.items || []),
                    { title: '', body: '' },
                  ])
                }
              >
                افزودن مورد
              </button>
            </>
          )}
        </article>
      ))}
      <div className="actions">
        <select
          aria-label="نوع بخش"
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          {blockTypes.map((item) => (
            <option key={item} value={item}>
              {typeLabels[item] || item}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="button outline"
          onClick={() =>
            update([
              ...blocks,
              { id: crypto.randomUUID(), type, enabled: true },
            ])
          }
        >
          افزودن بخش
        </button>
      </div>
    </fieldset>
  );
}

export function Editor({ entry, type, close, created, initialNotice }) {
  const home = type === 'PAGE' && entry?.slug === 'home';
  const TitleField = home ? 'textarea' : 'input';
  const [draft, setDraft] = useState(() =>
    home ? homePhotos(entry.draft) : entry?.draft || { title: '' },
  );
  const [tab, setTab] = useState('text');
  const [links, writeLinks] = useState(entry?.draft.links || []);
  const [specs, writeSpecs] = useState(() =>
    Object.entries(entry?.draft.specifications || {}),
  );
  function setLinks(value) {
    mark();
    writeLinks(value);
  }
  function setSpecs(value) {
    mark();
    writeSpecs(value);
  }
  const [slug, setSlug] = useState(entry?.slug || '');
  const [locale, setLocale] = useState(entry?.locale || 'fa-IR');
  const preview = useRef(null);
  const form = useRef(null);
  const [showPreview, setShowPreview] = useState(false);
  const [notice, setNotice] = useState(initialNotice || '');
  const [dirty, setDirty] = useState(false);
  const bypass = useRef(false);
  const blocker = useBlocker(() => dirty && !bypass.current);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    if (
      window.confirm(
        'تغییرات ذخیره نشده است. بدون ذخیره از ویرایشگر خارج می‌شوید؟',
      )
    )
      blocker.proceed();
    else blocker.reset();
  }, [blocker]);
  useEffect(() => {
    function warn(e) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    }
    function keys(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!preview.current?.open) form.current?.requestSubmit();
      }
    }
    window.addEventListener('beforeunload', warn);
    window.addEventListener('keydown', keys);
    return () => {
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('keydown', keys);
    };
  }, [dirty]);
  function mark() {
    setDirty(true);
    setNotice('');
    setProblem('');
  }

  const [problem, setProblem] = useState('');
  const cache = useQueryClient();
  const assets = useData('/admin/media');
  const update = (key, value) => {
    mark();
    setDraft((current) => ({ ...current, [key]: value }));
  };
  const save = useMutation({
    mutationFn: async ({ payload, publish }) => {
      const { data } = entry
        ? await api.put('/admin/content/' + entry.id, payload)
        : await api.post('/admin/content', payload);
      if (!publish) return { data };
      try {
        return {
          data: (await api.post('/admin/content/' + data.id + '/publish')).data,
          published: true,
        };
      } catch {
        return { data, failed: true };
      }
    },
    onSuccess: ({ data, published, failed }) => {
      setDirty(false);
      cache.setQueryData(
        ['/admin/content?type=' + type + '&id=' + data.id],
        [data],
      );
      cache.invalidateQueries({
        predicate: (q) =>
          q.queryKey[0]?.startsWith('/admin/content') ||
          q.queryKey[0] === '/admin/overview' ||
          (published && q.queryKey[0]?.startsWith('/public/')),
      });
      const message = failed
        ? 'پیش‌نویس ذخیره شد اما انتشار انجام نشد.'
        : published
          ? 'تغییرات منتشر شد.'
          : 'پیش‌نویس ذخیره شد.';
      setNotice(message);
      if (!entry) {
        bypass.current = true;
        created(data.id, message);
      }
    },
    onError: (error) =>
      setProblem(
        error.response?.data?.issues
          ?.map(({ path, message }) => path.join('.') + ' — ' + message)
          .join(', ') ||
          'ذخیره پیش‌نویس انجام نشد. یکتا بودن شناسه را بررسی کنید.',
      ),
  });
  const isProduct = type === 'PRODUCT';
  const isProject = type === 'PROJECT';
  const fields = ['summary', 'body', 'seoTitle', 'seoDescription'];
  if (isProject) fields.push('category', 'client', 'location', 'completedAt');
  if (isProduct) fields.push('category');
  if (type.endsWith('_CATEGORY')) fields.push('parent');
  if (type === 'SETTINGS') fields.push('accent');
  function submit(event) {
    event.preventDefault();
    if (save.isPending) return;
    const publish = event.nativeEvent.submitter?.value === 'publish';
    if (publish && !window.confirm('نسخه فعلی در سایت منتشر شود؟')) return;
    setProblem('');
    setNotice('');
    const values = new FormData(event.currentTarget);
    const extras = Object.fromEntries(
      Object.keys(lists)
        .filter((key) => values.has(key))
        .map((key) => [
          key,
          values
            .get(key)
            .split(/\r?\n/)
            .map((value) => value.trim())
            .filter(Boolean),
        ]),
    );
    try {
      if (type === 'MENU') extras.links = links;
      if (isProduct) {
        const rows = specs
          .filter(([k, v]) => k.trim() || v.trim())
          .map(([k, v]) => [k.trim(), v.trim()]);
        if (
          rows.some(([k]) => !k) ||
          new Set(rows.map(([k]) => k)).size !== rows.length
        )
          throw new Error('نام مشخصات فنی باید یکتا و غیرخالی باشد.');
        extras.specifications = Object.fromEntries(rows);
      }
    } catch (error) {
      setProblem(error.message);
      return;
    }
    save.mutate({
      publish,
      payload: { type, slug, locale, draft: { ...draft, ...extras } },
    });
  }
  return (
    <div className="editor">
      <div className="section-head">
        <h2>{entry ? entry.draft.title : 'مورد جدید'}</h2>
        <button className="button outline" onClick={() => close(false)}>
          بستن ویرایشگر
        </button>
      </div>
      <div className="tabs">
        {[
          ['text', 'اطلاعات'],
          ...(type === 'MENU' ? [] : [['photos', 'تصاویر']]),
          ...(type === 'PAGE' ? [['blocks', 'بخش‌های صفحه']] : []),
        ].map(([key, title]) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
          >
            {title}
          </button>
        ))}
      </div>
      <form
        inert={save.isPending}
        ref={form}
        onChange={mark}
        className="form"
        onInvalid={() => setTab('text')}
        onSubmit={submit}
      >
        <div className="surface" hidden={tab !== 'text'}>
          <label>
            {home ? 'عنوان صفحه اصلی (سطر دوم طلایی است)' : 'عنوان'}
            <TitleField
              dir={locale === 'fa-IR' ? 'rtl' : 'ltr'}
              maxLength={240}
              required
              value={draft.title}
              onChange={(event) => update('title', event.target.value)}
            />
          </label>
          <label>
            شناسه انگلیسی (Slug)
            <input
              dir="ltr"
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={slug}
              readOnly={!!entry?.publishedAt}
              onChange={(event) => setSlug(event.target.value)}
            />
          </label>
          <label>
            زبان
            <select
              value={locale}
              disabled={!!entry?.publishedAt}
              onChange={(event) => setLocale(event.target.value)}
            >
              <option value="fa-IR">فارسی</option>
              <option value="en-US">انگلیسی</option>
            </select>
          </label>
          {fields.map((key) => (
            <label key={key}>
              {textFields[key]}
              {key === 'body' || key === 'summary' ? (
                <textarea
                  dir={locale === 'fa-IR' ? 'rtl' : 'ltr'}
                  rows={key === 'body' ? 8 : 3}
                  value={draft[key] || ''}
                  onChange={(event) =>
                    update(key, event.target.value || undefined)
                  }
                />
              ) : (
                <input
                  type={key === 'completedAt' ? 'date' : 'text'}
                  value={draft[key] || ''}
                  onChange={(event) =>
                    update(key, event.target.value || undefined)
                  }
                />
              )}
            </label>
          ))}
          {type === 'MENU' && (
            <fieldset>
              <legend>پیوندهای منو</legend>
              {links.map(({ label, target }, index) => (
                <div key={index} className="actions">
                  <input
                    required
                    placeholder="عنوان"
                    aria-label="عنوان پیوند"
                    value={label}
                    onChange={(e) =>
                      setLinks(
                        links.map((link, i) =>
                          index === i
                            ? { ...link, label: e.target.value }
                            : link,
                        ),
                      )
                    }
                  />
                  <input
                    placeholder="مسیر (خالی برای خانه)"
                    aria-label="مسیر"
                    dir="ltr"
                    pattern="([a-z0-9\-]+(/[a-z0-9\-]+)?)?"
                    value={target}
                    onChange={(e) =>
                      setLinks(
                        links.map((link, i) =>
                          index === i
                            ? { ...link, target: e.target.value }
                            : link,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    disabled={!index}
                    onClick={() => setLinks(reorder(links, index, index - 1))}
                  >
                    بالا
                  </button>
                  <button
                    type="button"
                    disabled={index === links.length - 1}
                    onClick={() => setLinks(reorder(links, index, index + 1))}
                  >
                    پایین
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLinks(links.filter((_, i) => i !== index))
                    }
                  >
                    حذف
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={links.length >= 12}
                onClick={() => setLinks([...links, { label: '', target: '' }])}
              >
                + افزودن پیوند
              </button>
            </fieldset>
          )}
          {isProject && (
            <AssetPicker
              label="ویدئو"
              value={draft.video}
              media={assets.data}
              accept="video/"
              onChange={(value) => update('video', value)}
            />
          )}
          {isProduct && (
            <AssetPicker
              label="کاتالوگ PDF"
              value={draft.catalog}
              media={assets.data}
              accept="application/pdf"
              onChange={(value) => update('catalog', value)}
            />
          )}
          {isProduct && (
            <>
              <label>
                {lists.related}
                <textarea
                  name="related"
                  defaultValue={draft.related?.join('\n')}
                />
              </label>
              <fieldset>
                <legend>مشخصات فنی</legend>
                {specs.map(([name, value], i) => (
                  <div className="actions" key={i}>
                    <input
                      aria-label="نام مشخصه"
                      placeholder="نام مشخصه"
                      value={name}
                      onChange={(e) =>
                        setSpecs(
                          specs.map((pair, j) =>
                            i === j ? [e.target.value, value] : pair,
                          ),
                        )
                      }
                    />
                    <input
                      aria-label="مقدار"
                      placeholder="مقدار"
                      value={value}
                      onChange={(e) =>
                        setSpecs(
                          specs.map((pair, j) =>
                            i === j ? [name, e.target.value] : pair,
                          ),
                        )
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setSpecs(specs.filter((_, j) => i !== j))}
                    >
                      حذف
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setSpecs([...specs, ['', '']])}
                >
                  + افزودن مشخصه
                </button>
              </fieldset>
            </>
          )}
        </div>
        {tab === 'photos' && (
          <PhotoEditor
            draft={draft}
            change={(value) => {
              mark();
              setDraft(value);
            }}
            media={assets.data}
            home={home}
            gallery={
              type !== 'SETTINGS' && type !== 'BANNER' && type !== 'TESTIMONIAL'
            }
          />
        )}
        {tab === 'blocks' && (
          <Builder
            blocks={draft.blocks || []}
            update={(value) => {
              mark();
              update('blocks', value);
            }}
            media={assets.data}
          />
        )}
        <div className="actions save-bar">
          {problem && <p role="alert">{problem}</p>}
          <span aria-live="polite" className={dirty ? 'unsaved' : ''}>
            {!dirty && <Check size={16} />}
            {dirty
              ? 'تغییرات ذخیره نشده'
              : notice || (entry ? 'ذخیره شده' : 'مورد جدید')}
          </span>
          <button
            className="button outline"
            type="button"
            onClick={() => {
              setShowPreview(true);
              preview.current.showModal();
            }}
          >
            <Eye size={16} />
            پیش‌نمایش
          </button>
          <button
            className="button outline"
            disabled={save.isPending}
            title="Ctrl / ⌘ + S"
          >
            <Save size={16} />
            {save.isPending ? 'در حال ذخیره…' : 'ذخیره پیش‌نویس'}
          </button>
          <button
            className="button primary"
            disabled={save.isPending}
            type="submit"
            value="publish"
          >
            <Send size={16} />
            ذخیره و انتشار
          </button>
        </div>
      </form>
      <dialog
        ref={preview}
        onClose={() => setShowPreview(false)}
        className="preview-modal"
      >
        <div className="preview-top">
          <strong>پیش‌نمایش پیش‌نویس</strong>
          <button
            onClick={() => preview.current.close()}
            aria-label="بستن پیش‌نمایش"
          >
            <X />
          </button>
        </div>
        {showPreview && (
          <section
            className="preview public-site"
            onClick={(e) => {
              if (e.target.closest('a')) e.preventDefault();
            }}
            dir={locale === 'fa-IR' ? 'rtl' : 'ltr'}
            lang={locale}
          >
            {home ? (
              <HomePage
                data={{ ...draft, seedVersion: undefined }}
                locale={locale}
                fa={locale === 'fa-IR'}
              />
            ) : (
              <>
                <h2>{draft.title}</h2>
                <MediaImage
                  className="detail-image"
                  src={draft.image}
                  frame={draft.frame}
                />
                {draft.gallery && (
                  <EquipmentGallery
                    photos={draft.gallery}
                    frames={draft.galleryFrames}
                    fa={locale === 'fa-IR'}
                  />
                )}
                <p className="prose-copy">{draft.summary}</p>
                <p className="prose-copy">{draft.body}</p>
                <Blocks blocks={draft.blocks} locale={locale} />
              </>
            )}
          </section>
        )}
      </dialog>
    </div>
  );
}
