import { useState } from 'react';
import { CircleCheck, Send } from 'lucide-react';
import { contentUrl } from './catalog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { api, useApi } from '../app/api';
import { quoteChannels } from './quoteChannels';

const schema = z.object({
  name: z.string().trim().min(2).max(240),
  email: z.email().max(254),
  message: z.string().trim().min(10).max(8000),
});
const quoteSchema = schema.omit({ email: true }).extend({
  address: z.string().trim().min(5).max(500),
  phone: z
    .string()
    .trim()
    .max(32)
    .refine((value) =>
      /^\+?[0-9۰-۹٠-٩]{7,15}$/.test(value.replace(/[\s()-]/g, '')),
    ),
  channel: z.enum(Object.keys(quoteChannels)),
});

export function Inquiry({ quote, fa, product }) {
  const locale = fa ? 'fa-IR' : 'en-US';
  const [selected, setSelected] = useState(product || '');
  const catalog = useApi(quote ? contentUrl(locale, 'PRODUCT') : null);
  const items = catalog.data?.entries || [];
  const choice = items.find((i) => i.slug === selected);
  const extra = useApi(
    quote && selected && !choice && /^[a-z0-9-]+$/.test(selected)
      ? contentUrl(locale, 'PRODUCT', selected)
      : null,
  );
  const selectedProduct =
    choice?.published || extra.data?.entries[0]?.published;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(quote ? quoteSchema : schema) });
  const submit = useMutation({
    mutationFn: (values) =>
      api.post('/public/inquiries', {
        ...values,
        kind: quote ? 'QUOTE' : 'CONTACT',
        product: quote ? selected || undefined : undefined,
      }),
    onSuccess: () => reset(),
  });
  if (submit.isSuccess)
    return (
      <div className="surface sent">
        <CircleCheck size={44} />
        <h2>{fa ? 'با موفقیت ارسال شد' : 'Sent successfully'}</h2>
        {submit.isSuccess && (
          <p role="status">
            {quote
              ? fa
                ? 'درخواست شما ثبت شد. تیم فروش از راه انتخابی شما پیگیری می‌کند.'
                : 'Request received. Our sales team will follow up using your selected method.'
              : fa
                ? 'پیام ارسال شد.'
                : 'Your message was sent.'}
          </p>
        )}
        <button className="button outline" onClick={() => submit.reset()}>
          {fa ? 'ارسال پیام جدید' : 'Send another message'}
        </button>
      </div>
    );
  return (
    <form
      className={quote ? 'form surface quote-form' : 'form surface'}
      onSubmit={handleSubmit((values) => submit.mutate(values))}
    >
      {quote && (
        <p>
          {fa
            ? 'اطلاعات زیر را وارد کنید تا تیم فروش از راه انتخابی شما پیگیری کند.'
            : 'Tell us what you need and how our sales team should follow up.'}
        </p>
      )}
      {quote && (
        <label className="choose-product">
          {fa ? 'محصول موردنظر' : 'Product of interest'}
          <div>
            {selectedProduct?.image && (
              <img src={selectedProduct.image} alt="" />
            )}
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">
                {fa ? 'برای انتخاب محصول مشاوره می‌خواهم' : 'Help me choose'}
              </option>
              {selected && !choice && (
                <option value={selected}>
                  {selectedProduct?.title || selected}
                </option>
              )}
              {items.map((i) => (
                <option key={i.slug} value={i.slug}>
                  {i.published.title}
                </option>
              ))}
            </select>
          </div>
        </label>
      )}
      <label>
        {fa ? 'نام' : 'Name'}
        <input
          minLength={2}
          maxLength={240}
          autoComplete="name"
          {...register('name')}
          required
        />
      </label>
      {!quote && (
        <label>
          {fa ? 'ایمیل' : 'Email'}
          <input
            dir="ltr"
            type="email"
            autoComplete="email"
            {...register('email')}
            required
          />
        </label>
      )}
      {quote && (
        <>
          <label>
            {fa ? 'شماره تلفن' : 'Phone number'}
            <input
              dir="ltr"
              type="tel"
              autoComplete="tel"
              maxLength={32}
              required
              aria-invalid={!!errors.phone}
              {...register('phone')}
            />
            {errors.phone && (
              <span role="alert">
                {fa
                  ? 'شماره معتبر با ۷ تا ۱۵ رقم وارد کنید.'
                  : 'Enter a valid phone number with 7 to 15 digits.'}
              </span>
            )}
          </label>
          <label>
            {fa ? 'آدرس محل تحویل یا اجرا' : 'Delivery or installation address'}
            <textarea
              autoComplete="street-address"
              rows={2}
              minLength={5}
              maxLength={500}
              required
              {...register('address')}
            />
          </label>
          <fieldset className="quote-channels">
            <legend>
              {fa
                ? 'روش دریافت پیش‌فاکتور'
                : 'Preferred quotation contact method'}
            </legend>
            {Object.entries(quoteChannels).map(([value, labels]) => (
              <label key={value}>
                <input
                  type="radio"
                  value={value}
                  required
                  {...register('channel')}
                />
                {labels[fa ? 0 : 1]}
              </label>
            ))}
          </fieldset>
        </>
      )}
      <label>
        {quote
          ? fa
            ? 'چه محصول یا خدماتی نیاز دارید؟'
            : 'What products or services do you need?'
          : fa
            ? 'پیام'
            : 'Message'}
        <textarea
          rows="4"
          minLength={10}
          maxLength={8000}
          placeholder={
            quote
              ? fa
                ? 'مثلاً نوع دستگاه، ظرفیت موردنیاز یا ابعاد سنگ'
                : 'For example, equipment type, required capacity, or stone dimensions'
              : undefined
          }
          {...register('message')}
          required
        />
      </label>
      {!!Object.keys(errors).length && (
        <p role="alert">
          {fa
            ? 'لطفاً اطلاعات فرم را بررسی کنید.'
            : 'Check the highlighted details and enter at least 10 characters in your request.'}
        </p>
      )}
      {submit.isError && (
        <p role="alert">
          {fa
            ? 'ارسال ناموفق بود.'
            : 'Could not send your message. Please try again.'}
        </p>
      )}
      <button className="button primary" disabled={submit.isPending}>
        <Send size={17} />
        {submit.isPending
          ? fa
            ? 'در حال ارسال…'
            : 'Sending…'
          : quote
            ? fa
              ? 'ثبت درخواست پیش‌فاکتور'
              : 'Request a quotation'
            : fa
              ? 'ارسال'
              : 'Send message'}
      </button>
    </form>
  );
}
