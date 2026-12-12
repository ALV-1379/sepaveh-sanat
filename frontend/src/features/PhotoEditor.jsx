import { useState, useRef } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Plus,
  X,
  Upload,
  GripVertical,
  ImagePlus,
  RotateCcw,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../app/api';
import { heroPhoto, workshop, photoStyle, reorder } from './photos';

export function Framing({ src, frame = {}, change, wide = false }) {
  const { x = 50, y = 50, fit = 'cover' } = frame;
  const drag = useRef(null);
  return (
    <div className="framing">
      <div
        className={'crop ' + (wide ? 'wide' : '')}
        onPointerDown={(e) => {
          const image = e.currentTarget.firstChild;
          const w = image.clientWidth,
            h = image.clientHeight;
          const scale = Math.max(
            w / image.naturalWidth,
            h / image.naturalHeight,
          );
          if (!Number.isFinite(scale) || fit === 'contain') return;
          drag.current = {
            left: e.clientX,
            top: e.clientY,
            x,
            y,
            dx: image.naturalWidth * scale - w,
            dy: image.naturalHeight * scale - h,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const shift = (v, delta, overflow) =>
            overflow < 1
              ? v
              : Math.round(
                  Math.max(0, Math.min(100, v - (100 * delta) / overflow)),
                );
          change({
            ...frame,
            x: shift(d.x, e.clientX - d.left, d.dx),
            y: shift(d.y, e.clientY - d.top, d.dy),
          });
        }}
      >
        <img
          draggable={false}
          src={src}
          style={photoStyle(frame)}
          alt="پیش‌نمایش قاب"
        />
      </div>
      <div>
        <div className="actions">
          {[
            ['cover', 'پر کردن قاب'],
            ['contain', 'عکس کامل'],
          ].map(([mode, label]) => (
            <button
              type="button"
              key={mode}
              aria-pressed={fit === mode}
              onClick={() => change({ ...frame, fit: mode })}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            aria-label="بازنشانی قاب"
            onClick={() => change({})}
          >
            <RotateCcw size={17} />
          </button>
        </div>
        {fit === 'cover' ? (
          <>
            <p>عکس را داخل قاب بکشید یا جای آن را با لغزنده‌ها تنظیم کنید.</p>
            {['x', 'y'].map((axis, i) => (
              <label key={axis}>
                {i ? 'عمودی' : 'افقی'}
                <input
                  type="range"
                  dir="ltr"
                  min="0"
                  max="100"
                  value={frame[axis] ?? 50}
                  onChange={(e) =>
                    change({ ...frame, [axis]: Number(e.target.value) })
                  }
                />
              </label>
            ))}
          </>
        ) : (
          <p>تمام عکس بدون برش و کشیدگی نمایش داده می‌شود.</p>
        )}
      </div>
    </div>
  );
}
export function PhotoEditor({ draft, change, media = [], gallery, home }) {
  const [active, setActive] = useState(0),
    [drag, setDrag] = useState(-1),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const picker = useRef(null),
    cache = useQueryClient();
  const items = [
    { src: draft.image, frame: draft.frame },
    ...(draft.gallery || []).map((src, i) => ({
      src,
      frame: draft.galleryFrames?.[i],
    })),
  ];
  const selected = items[active];
  function commit(list, index) {
    change({
      ...draft,
      image: list[0].src,
      frame: list[0].frame,
      ...(gallery
        ? {
            gallery: list.slice(1).map((a) => a.src),
            galleryFrames: list.slice(1).map((a) => a.frame || {}),
          }
        : {}),
    });
    setActive(index);
  }
  function move(from, to) {
    if (from < 0 || to < 0 || to >= items.length || from === to) return;
    const list = reorder(items, from, to);
    if (list.slice(1).some((item) => !item.src)) {
      list.splice(
        list.findIndex((item) => !item.src),
        1,
      );
    }
    commit(list, to);
  }
  function pick(src) {
    const next = [...items];
    next[active] = { src };
    commit(next, active);
    picker.current.close();
  }
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    setBusy(true);
    setError('');
    const body = new FormData();
    body.append('file', file);
    body.append('public', 'true');
    try {
      const { data } = await api.post('/admin/media', body, { timeout: 60000 });
      cache.invalidateQueries({ queryKey: ['/admin/media'] });
      pick('/api/public/media/' + data.id);
    } catch {
      setError('بارگذاری انجام نشد. حجم و نوع تصویر را بررسی کنید.');
    } finally {
      setBusy(false);
    }
  }
  function open(i) {
    setActive(i);
    setError('');
    picker.current.showModal();
  }
  const choices = [
    ...media
      .filter((m) => m.isPublic && m.mime.startsWith('image/'))
      .map((m) => ['/api/public/media/' + m.id, m.name]),
    [heroPhoto, 'خط فرآوری سنگ'],
    ...['/showcase/fabrication.webp', ...workshop].map((src, i) => [
      src,
      i ? 'کارگاه ' + i : 'جوشکاری',
    ]),
  ];
  return (
    <section className="surface photo-editor">
      <div className="section-head">
        <h2>تصویر اصلی {gallery ? 'و گالری' : ''}</h2>
        {gallery && (
          <button
            type="button"
            className="button outline"
            disabled={!!items[0].src && items.length >= 25}
            onClick={() => open(items[0].src ? items.length : 0)}
          >
            <Plus size={18} />
            افزودن عکس
          </button>
        )}
      </div>
      {gallery && (
        <p>
          اولین قاب تصویر اصلی است. برای تغییر ترتیب، عکس‌ها را بکشید یا از
          فلش‌ها استفاده کنید.
        </p>
      )}
      <div className="film">
        {items.map(({ src }, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === active}
            draggable={!!src}
            onDragStart={(e) => {
              setDrag(i);
              e.dataTransfer.setData('text/plain', String(i));
            }}
            onDragEnd={() => setDrag(-1)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(drag, i);
              setDrag(-1);
            }}
            onClick={() => (src ? setActive(i) : open(i))}
          >
            {src ? <img src={src} alt="" draggable={false} /> : <ImagePlus />}
            <span>
              <GripVertical size={13} />
              {i ? i : 'اصلی'}
            </span>
          </button>
        ))}
      </div>
      {selected?.src && (
        <>
          <div className="actions">
            {gallery && (
              <>
                <button
                  type="button"
                  aria-label="انتقال به قبل"
                  disabled={!active}
                  onClick={() => move(active, active - 1)}
                >
                  <ArrowRight />
                </button>
                <button
                  type="button"
                  aria-label="انتقال به بعد"
                  disabled={!items[0].src || active >= items.length - 1}
                  onClick={() => move(active, active + 1)}
                >
                  <ArrowLeft />
                </button>
              </>
            )}
            <button type="button" onClick={() => open(active)}>
              تعویض عکس
            </button>
            <button
              type="button"
              onClick={() =>
                commit(
                  items.length === 1
                    ? [{}]
                    : items.filter((_, i) => i !== active),
                  0,
                )
              }
            >
              حذف از قاب
            </button>
          </div>
          <Framing
            src={selected.src}
            frame={selected.frame}
            wide={home && !active}
            change={(frame) =>
              commit(
                items.map((item, i) =>
                  i === active ? { ...item, frame } : item,
                ),
                active,
              )
            }
          />
        </>
      )}
      <dialog
        className="picker"
        ref={picker}
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => setActive((i) => Math.min(i, items.length - 1))}
      >
        <div className="section-head">
          <h2>انتخاب تصویر</h2>
          <button
            type="button"
            disabled={busy}
            onClick={() => picker.current.close()}
            aria-label="بستن"
          >
            <X />
          </button>
        </div>
        <label className="drop">
          <Upload />
          {busy ? 'در حال بارگذاری…' : 'بارگذاری تصویر عمومی از دستگاه'}
          <input
            type="file"
            disabled={busy}
            accept="image/jpeg,image/png,image/webp"
            onChange={upload}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="library">
          {choices.map(([src, name]) => (
            <button
              type="button"
              key={src}
              disabled={busy}
              onClick={() => pick(src)}
            >
              <img loading="lazy" src={src} alt="" />
              <span>{name}</span>
            </button>
          ))}
        </div>
      </dialog>
    </section>
  );
}
