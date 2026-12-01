<div align="center">

# Fast Copy for Gemini — نسخ سريع لـ Gemini

**نسخ فوري لردود Gemini الطويلة — بلا تجميد الصفحة**
**Instant, freeze-free copying for long Gemini replies**

[![Chrome](https://img.shields.io/badge/Chrome-MV3-1a73e8)](https://developer.chrome.com/docs/extensions/) [![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Install-1a73e8?logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/icabmccbammbebhfnpeepmlkbnjgkbnk) [![Locale](https://img.shields.io/badge/Arabic-English-7b4dff)](#الفكرة--the-idea) [![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

![مقارنة زمن النسخ — copy time comparison](docs/demo-comparison.gif)

*قياس حقيقي على جهاز واحد: من 8.64 ثانية مجمّدة إلى 45 مللي ثانية — والنتائج تختلف باختلاف الجهاز والرد.*
*Real measurement on one machine: from 8.64 s frozen to 45 ms — results vary by device and reply.*

</div>

---

## الفكرة | The idea

زر **«نسخ»** في Gemini يبني نسخة HTML منسّقة للحافظة عبر مسح تكراري يقرأ الأنماط المحسوبة ويكتبها **بالتناوب** لكل عنصر.
*The **Copy** button on Gemini builds a formatted HTML clipboard payload by walking every element and **interleaving** computed-style reads with style writes.*

فكل كتابة تُبطل الأنماط، وكل قراءة تالية تُجبر المتصفح على إعادة حساب أنماط المستند كاملًا.
*Each write invalidates styles, and each following read forces the browser to recalculate the whole document.*

في الردود الطويلة يتجمد الصفحة ثوانٍ كاملة (قِسنا حتى 12.9 ثانية) مع استنزاف نواة معالج كاملة وارتفاع مراوح الجهاز، ولا ينجح النسخ إلا بعد انتهاء التجميد.
*On long replies the page freezes for whole seconds (measured up to 12.9 s), pegging a CPU core with fans spinning — and the copy only lands once the freeze ends.*

تتولى هذه الإضافة زر النسخ (للردود الكبيرة فقط) وتبني **الحمولة نفسها** بمرحلتين سريعتين: قراءة كل القيم المحسوبة أولًا (إعادة حساب واحدة)، ثم كتابتها دفعة واحدة مع تجاهل ما لا يحتاج تغييرًا.
*This extension takes over the Copy button (large replies only) and builds **the same payload** in two fast passes: read every needed computed value first (one recalculation), then apply the writes in a single batch, skipping no-op writes.*

**النتيجة نفسها بلا تجميد.**
***Identical output, no freeze.***

## الاستخدام | Usage

- انسخ كالمعتاد: **HTML منسّق** لـ Word وGoogle Docs كما هو.
  *Copy as usual: **formatted HTML** for Word and Google Docs, unchanged.*
- و**Markdown نظيف** لـ Obsidian وVS Code: معادلات LaTeX (`$$…$$` و`$…$`)، أسوار شيفرة بأسماء اللغات، روابط، عناوين، قوائم، جداول، وتنسيق مضمّن.
  *And **clean Markdown** for Obsidian and VS Code: LaTeX math, fenced code with language tags, links, headings, lists, tables, inline formatting.*
- **Shift + النقر** يمرّر النسخ إلى مسار Gemini الأصلي حرفيًا، متى احتجته.
  ***Shift + Click** passes the copy through to Gemini's original path, verbatim, whenever you need it.*
- رسالة صغيرة تعرض زمن النسخ بالمللي ثانية.
  *A small toast shows the copy duration in milliseconds.*
- كل شيء محلي: لا خوادم، لا تحليلات، لا جمع بيانات.
  *Fully local: no servers, no analytics, no data collection.*

## التثبيت | Install

**⭐ الطريقة الموصى بها — من متجر Chrome** (تُتاح بضغطة واحدة بعد موافقة المراجعة على العنصر):
***⭐ Recommended — from the Chrome Web Store** (one click, available once the review approves the item):*

[![Install from Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-⬇_Install-1a73e8?logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/icabmccbammbebhfnpeepmlkbnjgkbnk)
*رابط العنصر: [chromewebstore.google.com/detail/…](https://chromewebstore.google.com/detail/icabmccbammbebhfnpeepmlkbnjgkbnk)*
*Item link: [chromewebstore.google.com/detail/…](https://chromewebstore.google.com/detail/icabmccbammbebhfnpeepmlkbnjgkbnk)*

**الطريقة اليدوية — تعمل الآن | Manual — works right now:**

1. نزّل الحزمة الجاهزة [store/fast-copy-for-gemini-1.6.1.zip](store/fast-copy-for-gemini-1.6.1.zip) وفكّها، أو استنسخ هذا المستودع.
   *Download the ready package and unzip it — or clone this repository.*
2. افتح `chrome://extensions` وفعّل **وضع المطوّر** (Developer mode).
   *Open chrome://extensions and enable **Developer mode**.*
3. اضغط **تحميل إضافة غير مضغوطة** (Load unpacked) واختر مجلد الإضافة.
   *Click **Load unpacked** and select the extension folder.*
4. أعد تحميل تبويب Gemini — وتعمل فورًا.
   *Reload your Gemini tab — it works immediately.*

## القيود | Limitations

- الرياضيات (KaTeX) تُتخطى في الحمولة كما تفعل حزمة Gemini الأصلية نفسها.
  *KaTeX subtrees are skipped in the payload exactly like Gemini's own bundle does.*
- الردود الصغيرة (أقل من 80 عنصرًا) تُترك لمسار Gemini الأصلي — سريعة بما يكفي.
  *Small replies (under 80 elements) stay on the native path — fast enough.*
- الردود البعيدة عن الشاشة يحذف Gemini نصها من DOM (ويعانيه المسار الأصلي أيضًا)؛ وتتحقق الإضافة من وجود نص فعلي قبل التدخل.
  *Off-screen replies have their text culled from the DOM (the native path suffers this too); the extension checks for real text before intervening.*
- الأرقام المعلنة قياسات على جهاز واحد وتختلف بين الأجهزة.
  *The published numbers are single-machine measurements and vary across devices.*

## الخصوصية | Privacy

لا شبكة، لا تتبع، لا تخزين — يعمل السكربت داخل الصفحة فقط عند النقر على زر النسخ.
*No network, no tracking, no storage — the script runs inside the page only when you click Copy.*

[سياسة الخصوصية الكاملة | Full privacy policy](store/privacy-policy.html)

---

<div align="center">

**إضافة مستقلة — غير تابعة لـ Google ولا معتمدة منها؛ Gemini علامة تجارية مسجلة لشركة Google LLC.**
**Independent extension — not affiliated with or endorsed by Google. Gemini is a trademark of Google LLC.**

مرخصة برخصة [MIT](LICENSE) · Licensed under [MIT](LICENSE)

</div>
