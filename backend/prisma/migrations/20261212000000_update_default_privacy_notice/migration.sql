-- Update each copy only if it still contains the original notice.
UPDATE "Content" AS c
SET "draft" = CASE WHEN c."draft" ->> 'body' = notice.old_body
                   THEN jsonb_set(c."draft", '{body}', to_jsonb(notice.new_body))
                   ELSE c."draft" END,
    "published" = CASE WHEN c."published" ->> 'body' = notice.old_body
                       THEN jsonb_set(c."published", '{body}', to_jsonb(notice.new_body))
                       ELSE c."published" END,
    "updatedAt" = CURRENT_TIMESTAMP
FROM (VALUES
  ('en-US', 'When you request a quotation, we collect your phone number, address, preferred contact method, and request details so our sales team can respond. General contact requests use your email. Optional analytics collect page paths, device category, and an anonymous browser identifier. You can change your choice at any time.', 'When you request a quotation, we collect your phone number, address, preferred contact method, and request details so our sales team can respond. General contact requests use your email. We automatically count page views using the page path, device type, browser family, referring domain and a random ID for this tab. We respect Do Not Track and Global Privacy Control.'),
  ('fa-IR', 'برای پیگیری پیش‌فاکتور، شماره تلفن، آدرس، روش تماس انتخابی و شرح درخواست دریافت می‌شود. برای پیام‌های عمومی از ایمیل استفاده می‌کنیم. تحلیل اختیاری شامل مسیر صفحه، نوع دستگاه و شناسه ناشناس مرورگر است. می‌توانید انتخاب خود را تغییر دهید.', 'برای پیگیری پیش‌فاکتور، شماره تلفن، آدرس، روش تماس انتخابی و شرح درخواست دریافت می‌شود. برای پیام‌های عمومی از ایمیل استفاده می‌کنیم. برای شمارش خودکار بازدیدها، مسیر صفحه، نوع دستگاه و مرورگر، دامنهٔ ارجاع‌دهنده و شناسهٔ تصادفی مخصوص همان تب را ثبت می‌کنیم. اگر قابلیت «ردیابی نشود» یا کنترل جهانی حریم خصوصی (GPC) فعال باشد، بازدید ثبت نمی‌شود.')
) AS notice(locale, old_body, new_body)
WHERE c."type" = 'PAGE' AND c."slug" = 'privacy' AND c."locale" = notice.locale
  AND (c."draft" ->> 'body' = notice.old_body OR c."published" ->> 'body' = notice.old_body);
