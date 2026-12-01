<div align="center">

# Fast Copy for Gemini — نسخ سريع لـ Gemini

**نسخ فوري لردود Gemini الطويلة — بلا تجميد الصفحة**
**Instant, freeze-free copying for long Gemini replies**

[![Chrome](https://img.shields.io/badge/Chrome-MV3-1a73e8)](https://developer.chrome.com/docs/extensions/) [![Locale](https://img.shields.io/badge/العربية-English-7b4dff)](#العربية) [![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

![مقارنة زمن النسخ — copy time comparison](docs/demo-comparison.gif)

*قياس حقيقي على جهاز واحد: من 8.64 ثانية مجمّدة إلى 45 مللي ثانية — النتائج تختلف باختلاف الجهاز والرد*
*Real measurement on one machine: from 8.64 s frozen to 45 ms — results vary by device and reply*

</div>

---

<div dir="rtl">

## العربية

### المشكلة

زر **«نسخ»** في [gemini.google.com](https://gemini.google.com) يبني نسخة HTML منسّقة للحافظة عبر مسح تكراري يقرأ الأنماط المحسوبة ويكتبها **بالتناوب** لكل عنصر — كل كتابة تُبطل الأنماط، وكل قراءة تالية تُجبر المتصفح على إعادة حساب أنماط المستند كاملًا. في الردود الطويلة يتجمد الصفحة ثوانٍ كاملة (قِسنا حتى 12.9 ثانية) مع استنزاف نواة معالج كاملة وارتفاع مراوح الجهاز، ولا ينجح النسخ إلا بعد انتهاء التجميد.

### الحل

تتولى هذه الإضافة زر النسخ (للردود الكبيرة فقط) وتبني **الحمولة نفسها** بطريقة ثنائية المراحل: قراءة كل القيم المحسوبة أولًا (إعادة حساب واحدة)، ثم كتابتها دفعة واحدة مع تجاهل ما لا يحتاج تغييرًا — **النتيجة نفسها بلا تجميد**.

- **HTML منسّق** لـ Word وGoogle Docs كما هو
- **Markdown نظيف** لـ Obsidian وVS Code: معادلات LaTeX (`$$…$$` و`$…$`)، أسوار شيفرة بأسماء اللغات، روابط، عناوين، قوائم، جداول، وتنسيق مضمّن — يُولَّد من DOM على جهازك بالكامل
- رسالة صغيرة تعرض زمن النسخ بالمللي ثانية
- **Shift + النقر** يمرّر النسخ إلى مسار Gemini الأصلي حرفيًا متى احتجته
- كل شيء محلي: لا خوادم، لا تحليلات، لا جمع بيانات

### التثبيت

1. نزّل الحزمة الجاهزة [store/fast-copy-for-gemini-1.6.1.zip](store/fast-copy-for-gemini-1.6.1.zip) وفكّها، أو نزّل المستودع كاملًا
2. افتح `chrome://extensions` وفعّل **وضع المطوّر** (Developer mode)
3. اضغط **تحميل إضافة غير مضغوطة** (Load unpacked) واختر مجلد الإضافة
4. أعد تحميل تبويب Gemini — وستعمل فورًا

### القيود المعروفة

- الرياضيات (KaTeX) تُتخطى في الحمولة كما تفعل حزمة Gemini الأصلية نفسها
- الردود الصغيرة (أقل من 80 عنصرًا) تُترك لمسار Gemini الأصلي — سريعة بما يكفي
- الردود البعيدة عن الشاشة يحذف Gemini نصها من DOM (وهو ما يعانيه المسار الأصلي أيضًا)؛ تتحقق الإضافة من وجود نص فعلي قبل التدخل
- الأرقام المعلنة قياسات على جهاز واحد وتختلف بين الأجهزة

### الخصوصية

لا شبكة، لا تتبع، لا تخزين — يعمل السكربت داخل الصفحة فقط عند النقر على زر النسخ. [سياسة الخصوصية الكاملة](store/privacy-policy.html).

</div>

---

## English

### The problem

The **Copy** button on [gemini.google.com](https://gemini.google.com) builds a formatted HTML clipboard payload by walking every element and **interleaving** computed-style reads with style writes — each write invalidates styles and each following read forces a full-document recalculation. On long replies this freezes the page for whole seconds (we measured up to 12.9 s), pegs a CPU core (fans spinning), and the copy only lands once the freeze ends.

### The solution

This extension takes over the Copy button (large replies only) and builds **the same payload** in two fast passes: read every needed computed value first (one recalculation), then apply the writes in a single batch, skipping no-op writes — **identical output, no freeze**.

- **Formatted HTML** for Word and Google Docs, unchanged
- **Clean Markdown** for Obsidian and VS Code: LaTeX math (`$$…$$`, `$…$`), fenced code with language tags, links, headings, lists, tables, inline formatting — generated from the DOM entirely on your device
- A small toast shows the copy duration in milliseconds
- **Shift + Click** passes the copy through to Gemini's original path, verbatim
- Fully local: no servers, no analytics, no data collection

### Install

1. Download the ready package [store/fast-copy-for-gemini-1.6.1.zip](store/fast-copy-for-gemini-1.6.1.zip) and unzip it — or clone this repository
2. Open `chrome://extensions` and enable **Developer mode**
3. Click **Load unpacked** and select the extension folder
4. Reload your Gemini tab — it works immediately

### Known limitations

- KaTeX subtrees are skipped in the payload exactly like Gemini's own bundle does
- Small replies (under 80 elements) are left to the native path — fast enough
- Off-screen replies have their text culled from the DOM by Gemini (the native path suffers this too); the extension checks for real text before intervening
- The published numbers are single-machine measurements and vary across devices

### Privacy

No network, no tracking, no storage — the script runs inside the page only when you click Copy. Full [privacy policy](store/privacy-policy.html).

---

<div align="center">

**Independent extension — not affiliated with or endorsed by Google. Gemini is a trademark of Google LLC.**
**إضافة مستقلة — غير تابعة لـ Google ولا معتمدة منها؛ Gemini علامة تجارية مسجلة لشركة Google LLC.**

Licensed under [MIT](LICENSE) · مرخصة برخصة MIT

</div>
