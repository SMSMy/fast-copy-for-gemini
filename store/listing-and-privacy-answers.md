# Fast Copy for Gemini — نصوص المتجر وإجابات الخصوصية

> ملاحظة: حزمة الـzip تُبنى بأمر المستخدم ليتزامن رقمها مع الإصدار النهائي قبل الرفع.

## وصف المتجر المفصّل (Detail description — EN)

```
Copy long Gemini replies instantly — no page freeze.

Gemini's default copy path reads computed styles and writes them back
interleaved for every element, forcing the browser to recalculate the whole
document between reads. On long replies that blocks the page for seconds.

Fast Copy for Gemini intercepts the reply's Copy button and builds the same
clipboard payload (plain text + formatted HTML) in two fast passes: read all
needed computed values first, then apply the writes in one batch — the same
result, without the freeze.

• Works only on gemini.google.com
• 100% on-device: no servers, no analytics, no data collection, no tracking
• Plain text comes out as clean Markdown generated on-device: LaTeX math,
  fenced code with language tags, links, headings, lists, tables, inline
  formatting
• Prefer Gemini's original output verbatim? Shift+Click the Copy button
• A small toast shows the copy duration
• Measured on one machine (≈5,000-char reply): from ≈8.6 s frozen to ≈41 ms;
  results vary by device and reply

If Google fixes this natively, you can simply remove the extension.

Independent extension — not affiliated with or endorsed by Google.
Gemini is a trademark of Google LLC.
```

## وصف المتجر المفصّل (AR)

```
نسخ فوري لردود Gemini الطويلة دون تجميد الصفحة.

مسار النسخ الافتراضي في Gemini يقرأ الأنماط المحسوبة ويكتبها بالتناوب لكل
عنصر، فيُعاد حساب المستند كاملًا بين القراءات مرات فمرات، وتتجمد الصفحة ثوانٍ
في الردود الطويلة.

تتولى هذه الإضافة زر «نسخ» في الرد وتبني الحمولة نفسها (نص + HTML منسّق)
على مرحلتين سريعتين: قراءة كل القيم المحسوبة أولًا، ثم كتابتها دفعة واحدة
واحدة — النتيجة نفسها بلا تجميد.

• تعمل على gemini.google.com وحدها
• معالجة محلية بالكامل: لا خوادم ولا تحليلات ولا جمع بيانات ولا تتبع
• النص المنسوخ ماركداون نظيف يُولَّد على جهازك: معادلات LaTeX، أسوار شيفرة
  بأسماء اللغات، روابط وعناوين وقوائم وجداول وتنسيق مضمّن
• تفضّل مخرج Gemini الأصلي حرفيًا؟ اضغط Shift مع النقر
• رسالة صغيرة تعرض زمن النسخ
• قياس على جهاز واحد (رد من نحو 5000 حرف): من نحو 8.6 ثانية مجمّدة إلى
  نحو 41 مللي ثانية؛ وتختلف النتائج باختلاف الجهاز والرد

إن أصلحت Google المشكلة أصلًا فاحذف الإضافة ببساطة.

إضافة مستقلة — غير تابعة لـ Google ولا معتمدة منها.
Gemini علامة تجارية مسجلة لشركة Google LLC.
```

## تبويب الخصوصية (Privacy practices tab — answers to paste)

**Single purpose:**
```
Replace Gemini's slow copy-button clipboard formatting with a fast two-pass
(read-all, then write-all) style resolver so copying long replies does not
freeze the page.
```

**Permission justification** (الإضافة تعمل عبر content_scripts.matches فقط، بلا host_permissions):
```
The content script is declared only for https://gemini.google.com/* so it can
intercept the reply Copy button and build the clipboard payload locally in the
page's context. No other sites are accessed, and no data leaves the device.
```

**Data usage disclosures:**
- Does this item handle user data? → **Yes**
- Types: ✔ **Website content** (the selected reply's text/HTML, processed locally)
- Certifications: ✔ Compliance with Chrome Web Store User Data Policy **Limited use** (processed locally only; never transmitted, sold, or used for ads)
- Privacy policy URL: رابط صفحة `privacy-policy.html` (مثلًا عبر GitHub Pages)

**Notes for reviewers (حقل ملاحظات المراجعين):**
```
1) Open https://gemini.google.com and sign in with any Google account.
2) Open or generate a long reply (or scroll a long conversation).
3) Click the reply's Copy button.
Expected: instant copy plus a small toast showing the elapsed time and the
number of styled elements. Shift+Click bypasses the extension and uses the
original copy path. No network requests are made; everything is local.
```

## خطوات ما قبل النشر (لا تُنجز برمجيًا)

1. حساب مطوّر جديد (بريد مخصص — لا يمكن تغييره لاحقًا) + تفعيل التحقق بخطوتين + رسم 5 دولارات لمرة واحدة.
2. الإقرار بصفة **التاجر/غير تاجر** (إلزامي للجميع؛ للاستخدام غير التجاري اختر Non-Trader).
3. استضافة `privacy-policy.html` (مثلًا عبر GitHub Pages) ووضع رابطها في تبويب الخصوصية.
4. بناء حزمة الـzip (بأمر المستخدم)، ثم رفعها مع اللقطات الثلاث والأيقونة 128 والبلاطتين الاختياريتين.
