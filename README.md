<div align="center">

# ⚡ Fast Copy for Gemini

**نسخ فوري لردود Gemini الطويلة — بلا تجميد للصفحة**  
*Instant, freeze-free copying for long Gemini replies*

<br>

[![Install from Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Install_Extension-1a73e8?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/icabmccbammbebhfnpeepmlkbnjgkbnk)

[![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest_V3-1a73e8?style=flat-square&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/)
[![Privacy](https://img.shields.io/badge/Privacy-100%25_Local-188038?style=flat-square)](store/privacy-policy.html)
[![Bilingual](https://img.shields.io/badge/Docs-Arabic_%7C_English-7b4dff?style=flat-square)](#ar)
[![License](https://img.shields.io/badge/License-MIT-0f9d58?style=flat-square)](LICENSE)

<br>

**[العربية](#ar)** &nbsp;·&nbsp; **[English](#en)**

<br>

![مقارنة زمن النسخ — Copy time comparison](docs/demo-comparison.gif)

<sub>
قياس حقيقي على جهاز واحد: من <b>8.64 ثانية</b> تجميد إلى <b>45 مللي ثانية</b> — تختلف النتائج باختلاف الجهاز وحجم الرد.<br>
Single-machine benchmark: from <b>8.64 s</b> frozen down to <b>45 ms</b> — results vary by device and reply size.
</sub>

</div>

---

<a id="ar"></a>

> 🌐 **English?** [Jump to the English version ↓](#en)

<div dir="rtl">

## لماذا هذه الإضافة؟

عند النقر على زر **«نسخ»** في Gemini، يبني الموقع نسخة HTML منسّقة للحافظة عبر المرور التكراري على كل عنصر في الرد، مع **قراءة الأنماط المحسوبة وكتابتها بالتناوب**.

كل عملية كتابة تُبطل الأنماط الحالية، وكل عملية قراءة تالية تُجبر المتصفح على إعادة حساب أنماط المستند كاملًا. وفي الردود الطويلة يؤدي هذا التداخل إلى **تجميد الصفحة لثوانٍ كاملة** (قِيس حتى **12.9 ثانية**)، مع استهلاك كامل لنواة المعالج وارتفاع صوت المراوح — ولا يكتمل النسخ إلا بعد انتهاء التجميد.

تتولى **Fast Copy for Gemini** معالجة النقر على زر النسخ *(للردود الكبيرة فقط)* وتبني **الحمولة نفسها تمامًا** على مرحلتين منفصلتين وسريعتين:
1. **مرحلة القراءة:** قراءة كل القيم المحسوبة المطلوبة أولًا دفعةً واحدة *(إعادة حساب واحدة فقط)*.
2. **مرحلة الكتابة:** تطبيق الأنماط دفعةً واحدة مع تخطّي أي كتابات لا تُحدث تغييرًا.

<div dir="ltr">

```text
Gemini Native :  read → write → [recalc] → read → write → [recalc] × N   ⛔ Freeze
Fast Copy     :  read × N → [1 recalc] → write changed × N               ⚡ Instant
```

</div>

### مقارنة الأداء

| المعيار | المسار الأصلي في Gemini | Fast Copy for Gemini |
| ---: | ---: | ---: |
| **آلية التنفيذ** | قراءة وكتابة متداخلة لكل عنصر | مرحلتان منفصلتان (قراءة شاملة ثم كتابة مجمّعة) |
| **تجميد الصفحة** | ثوانٍ كاملة (حتى **12.9 ثانية**) مع إجهاد المعالج | **بلا تجميد** |
| **زمن النسخ المقاس\*** | **8.64 ثانية** | **45 مللي ثانية** |
| **مخرجات الحافظة** | HTML منسّق + نص عادي | **نفس الـ HTML المنسّق** + Markdown نظيف |

<sub>* قياس حقيقي على جهاز واحد؛ تختلف النتائج باختلاف الجهاز وحجم الرد.</sub>

---

## المميزات والاستخدام

- **HTML منسّق كالمعتاد:** الصق مباشرة في **Word** و**Google Docs** بالتنسيق نفسه دون أي تغيير.
- **Markdown نظيف للمحررات:** جاهز لـ **Obsidian** و**VS Code**، ويشمل معادلات LaTeX (`$$…$$` و`$…$`)، وكتل الشيفرة البرمجية مع تحديد اللغات، والروابط، والعناوين، والقوائم، والجداول، والتنسيق المضمّن.
- **الرجوع الفوري للمسار الأصلي (`Shift + Click`):** اضغط `Shift` أثناء النقر على زر النسخ لتمرير العملية إلى مسار Gemini الأصلي حرفيًا متى احتجت إليه.
- **إشعار فوري بالزمن:** رسالة خفيفة تعرض مدة النسخ بالمللي ثانية فور اكتماله.
- **محلي بالكامل:** لا خوادم، لا تحليلات، ولا جمع بيانات.

---

## التثبيت

### الخيار الأول: متجر Chrome الإلكتروني *(موصى به)*

التثبيت بضغطة واحدة عبر [صفحة الإضافة في متجر Chrome](https://chromewebstore.google.com/detail/icabmccbammbebhfnpeepmlkbnjgkbnk)    

### الخيار الثاني: التثبيت اليدوي 

1. نزّل الحزمة الجاهزة [`store/fast-copy-for-gemini-1.6.1.zip`](store/fast-copy-for-gemini-1.6.1.zip) وفكّ ضغطها، أو استنسخ هذا المستودع.
2. افتح `chrome://extensions` في المتصفح وفعّل **وضع المطوّر** *(Developer mode)*.
3. اضغط على **تحميل إضافة غير مضغوطة** *(Load unpacked)* واختر مجلد الإضافة.
4. أعد تحميل تبويب Gemini — وستعمل الإضافة مباشرةً.

---

## القيود والملاحظات التقنية

- **معادلات KaTeX:** تُتخطى فروع KaTeX في حمولة الأنماط المنسّقة تمامًا كما تفعل حزمة Gemini الأصلية.
- **الردود القصيرة:** الردود التي تقل عن **80 عنصرًا** تُترك لمسار Gemini الأصلي لكونها سريعة بما يكفي.
- **الردود البعيدة عن الشاشة:** يحذف Gemini نص الردود البعيدة من شجرة DOM (وهو قيد يطال المسار الأصلي أيضًا)؛ لذا تتحقق الإضافة من وجود نص فعلي قبل التدخل.
- **تفاوت النتائج:** الأرقام المعلنة هي قياسات على جهاز واحد، وتختلف باختلاف مواصفات الجهاز وطول الرد.

---

## الخصوصية

لا اتصالات شبكية، لا تتبع، ولا تخزين بيانات — يعمل السكربت محليًا داخل الصفحة فقط عند النقر على زر النسخ.

📄 **[اطّلع على سياسة الخصوصية الكاملة](store/privacy-policy.html)**

</div>

---

<a id="en"></a>

<div dir="rtl">

> 🌐 **تقرأ بالعربية؟** [العودة إلى النسخة العربية ↑](#ar)

</div>

<div dir="ltr">

## Why This Exists

Clicking Gemini's native **Copy** button builds a formatted HTML clipboard payload by recursively walking every element in the reply and **interleaving** computed-style reads with style writes.

Every write invalidates styles, and every subsequent read forces the browser to recalculate styles across the entire document. On long replies, this causes the page to **freeze for seconds** (measured up to **12.9 s**), pegging a CPU core with fans spinning — and the copy only lands once the freeze ends.

**Fast Copy for Gemini** intercepts clicks on the Copy button *(large replies only)* and builds the **exact same payload** in two fast, decoupled passes:
1. **Read pass:** Read every required computed style up front *(a single recalculation)*.
2. **Write pass:** Apply style writes in one batch, skipping no-op writes.

```text
Gemini Native :  read → write → [recalc] → read → write → [recalc] × N   ⛔ Freeze
Fast Copy     :  read × N → [1 recalc] → write changed × N               ⚡ Instant
```

### Performance Comparison

| Metric | Gemini Native Copy | Fast Copy for Gemini |
| :--- | :--- | :--- |
| **Execution Model** | Interleaved read/write per element | Two-pass batch (read all → write changed) |
| **UI Freeze** | Several seconds (up to **12.9 s** measured), 100% CPU core | **None** |
| **Measured Copy Time\*** | **8.64 s** | **45 ms** |
| **Clipboard Output** | Formatted HTML + plain text | **Identical HTML** + clean Markdown |

<sub>* Single-machine measurement; actual results vary by device and reply size.</sub>

---

## Features & Usage

- **Formatted HTML (Unchanged):** Paste straight into **Word** and **Google Docs** with formatting preserved as usual.
- **Clean Markdown:** Ready for **Obsidian** and **VS Code** — includes LaTeX math (`$$…$$` and `$…$`), fenced code blocks with language tags, links, headings, lists, tables, and inline formatting.
- **Native Fallback (`Shift + Click`):** Hold `Shift` while clicking Copy to pass through to Gemini's original copy path verbatim whenever needed.
- **Duration Toast:** A subtle toast displays the exact copy duration in milliseconds.
- **100% Local:** No servers, no analytics, no data collection.

---

## Installation

### Option 1: Chrome Web Store *(Recommended)*

One-click install via the [Chrome Web Store listing](https://chromewebstore.google.com/detail/icabmccbammbebhfnpeepmlkbnjgkbnk) *(available once store review approves the item)*.

### Option 2: Manual Install *(Works Right Now)*

1. Download the ready package [`store/fast-copy-for-gemini-1.6.1.zip`](store/fast-copy-for-gemini-1.6.1.zip) and unzip it — or clone this repository.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the extension folder.
4. Reload your Gemini tab — it works immediately.

---

## Limitations & Notes

- **KaTeX Subtrees:** KaTeX subtrees are skipped in the styled payload, matching Gemini's own bundle behavior.
- **Short Replies:** Replies under **80 elements** remain on Gemini's native path — already fast enough.
- **Off-Screen Replies:** Gemini culls text from off-screen replies in the DOM (affecting the native path too); the extension verifies that real text exists before intervening.
- **Benchmarks:** Published numbers come from single-machine measurements and vary across devices and replies.

---

## Privacy

No network requests, no tracking, no storage — the script runs strictly locally inside the page, and only when you click Copy.

📄 **[Read the full privacy policy](store/privacy-policy.html)**

</div>

---

<div align="center">

<sub>
<b>إضافة مستقلة</b> — غير تابعة لـ Google ولا معتمدة منها؛ Gemini علامة تجارية مسجلة لشركة Google LLC.<br>
<b>Independent extension</b> — not affiliated with or endorsed by Google. Gemini is a trademark of Google LLC.
</sub>

<br><br>

مرخصة برخصة [MIT](LICENSE) &nbsp;·&nbsp; Licensed under [MIT](LICENSE)

</div>
