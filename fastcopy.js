/*
 * Fast Copy for Gemini v1.6.1 — content script (ISOLATED world, run at document_start)
 * (اختير ISOLATED اختبارًا عمليًا: الاعتراض وكتابة الحافظة يعملان منه، مع
 *  نظافة Zone.js وعدم تلويث نطاق الصفحة)
 *
 * المشكلة: زر «نسخ» في Gemini يبني نسخة HTML منسّقة للحافظة عبر مسح تكراري
 * يقلب قراءات الأنماط المحسوبة مع كتاباتها، فكل كتابة تُبطل الأنماط وكل قراءة
 * تالية تُعيد حساب المستند كاملًا => تجميد قد يبلغ عشرات الثواني في الردود
 * الطويلة (قياسات حية في مجلد report/).
 *
 * الحل: نتولّى زر النسخ أنفسنا (فقط للردود الكبيرة) ونبني نفس الحمولة
 * بطريقة ثنائية المراحل: قراءة كل القيم المحسوبة أولًا (إعادة حساب واحدة)
 * ثم كتابتها دفعة واحدة مع تخطي الكتابات عديمة الأثر — نفس النتيجة بلا تجميد.
 *
 * ملاحظات تصميمية:
 * - الكشف عن الزر مستقل عن اللغة: عبر عنصر <copy-button> المخصص في بنية
 *   Gemini نفسها (تحقق مباشر في DOM الحقيقي)، مع بقاء التسميات احتياطًا،
 *   والحراس عبر composedPath كاملًا (يعبر حدود Shadow DOM).
 * - أسماء الخصائص عبر style.item(i) (ضمانة المواصفة) — Object.keys(style)
 *   في Chrome يتصرف بشكل غير متسق (فهارس رقمية أحيانًا).
 * - النسخة تُلحق داخل حاوية إخفاء (position:fixed خارج الشاشة + opacity:0
 *   ضد أسلاف transform/contain) بجوار العنصر الأصلي في نفس الأب — كما تفعل
 *   حزمة Gemini — فلا تتسرب أنماط الإخفاء إلى الحمولة. لا نستخدم
 *   display:none حتى تبقى القيم المعتمدة على التخطيط صالحة.
 * - KaTeX تُتخطى كليًا (لا قراءة ولا كتابة ولا حتى تصفير height/width) —
 *   مطابقة لتخطي حزمة Gemini نفسها، والتصفية تجري في محرك CSS عبر
 *   [style]:not(.katex, .katex *) قبل وصول أي عقدة إلى جافاسكربت.
 * - النسخ يبدأ فورًا داخل مهمة النقر؛ مؤقّت «جارٍ النسخ» يُضبط بعد انتهاء
 *   البناء الثقيل وقبل الكتابة للحافظة فقط، فيظهر حصرًا لو تأخر نظام
 *   الحافظة نفسه (مؤقّت لا يمكنه العمل أثناء الحجب المتزامن أصلًا).
 * - نص text/plain هو Markdown نظيف يُولَّد من DOM مباشرة (معادلات LaTeX عبر
 *   data-math/annotation، كتل شيفرة بأسوارها ولغاتها، روابط وعناوين وجداول
 *   وقوائم وتنسيق مضمّن) — بدل innerText الذي يفقد كل ذلك؛ وShift+Click يبقى
 *   مخرجًا لمخرج Gemini الأصلي حرفيًا.
 */
(() => {
  if (window.__geminiFastCopyInstalled) return;
  window.__geminiFastCopyInstalled = true;
  window.__gfcVersion = '1.6.1';

  // واجهة ثنائية اللغة: نتبع لغة واجهة المتصفح (chrome.i18n.getUILanguage)
  // لا navigator.language — فالأخير يعيد لغة المحتوى المفضلة وقد تختلف عن
  // لغة الواجهة (مثل: واجهة إنجليزية وقائمة محتوى تبدأ بـar-SA)
  let AR = false;
  try {
    if (chrome.i18n && typeof chrome.i18n.getUILanguage === 'function') {
      AR = (chrome.i18n.getUILanguage() || '').toLowerCase().startsWith('ar');
    } else {
      AR = (navigator.language || '').toLowerCase().startsWith('ar');
    }
  } catch (_) {
    AR = (navigator.language || '').toLowerCase().startsWith('ar');
  }
  const T = AR ? {
    busy: 'جارٍ النسخ…',
    done: (ms, n, textOnly) => `تم النسخ ✓ (${n} عنصرًا · ${ms} مللي ثانية${textOnly ? ' · نص فقط' : ''})`,
    textOnlyFallback: 'تم النسخ كنص فقط — تعذّر النسخ المنسّق',
    textOnly: 'تم النسخ كنص فقط',
    failed: 'فشل النسخ — جرّب مرة أخرى',
    errRich: '[Fast Copy for Gemini] تعذّر النسخ المنسّق، نجرّب النص فقط:',
    errFallback: '[Fast Copy for Gemini] تعذّر المسار البديل:',
    ready: (v) => `[Gemini Fast Copy v${v}] الإضافة جاهزة — تُنسخ الردود الطويلة عبر المنسّق السريع.`,
  } : {
    busy: 'Copying…',
    done: (ms, n, textOnly) => `Copied ✓ (${n} styled elements · ${ms} ms${textOnly ? ' · text only' : ''})`,
    textOnlyFallback: 'Copied as plain text — rich copy failed',
    textOnly: 'Copied as plain text',
    failed: 'Copy failed — try again',
    errRich: '[Fast Copy for Gemini] rich copy failed, trying plain text:',
    errFallback: '[Fast Copy for Gemini] fallback path failed:',
    ready: (v) => `[Gemini Fast Copy v${v}] ready — copying large replies via the fast serializer.`,
  };

  // التسميات احتياط فقط؛ الكشف الأساسي عبر عنصر <copy-button> البنيوي
  const COPY_LABELS = new Set(['نسخ', 'copy', 'copy response', 'نسخ الرد']);
  // نعترض فقط ما يبرر: تحتها يبقى مسار Gemini الأصلي (سريع بما يكفي)
  const MIN_ELEMENTS = 80;
  const MIN_TEXT = 30;
  // تُحذف دائمًا في نهاية معالجة العنصر (دلالات حزمة Gemini نفسها)
  const CLEAR_SET = new Set(['overflow', 'height', 'width']);
  const busy = { seq: 0, active: false };

  // ---------- عناصر الواجهة: إشعار واحد يُعاد استخدامه ----------

  let toastEl = null;
  function toast(text, kind = 'info', sticky = false) {
    if (!toastEl || !toastEl.isConnected) {
      toastEl = document.createElement('div');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.dir = 'auto';
      toastEl.style.cssText = [
        'position:fixed', 'bottom:24px', 'left:50%', 'transform:translateX(-50%)',
        'z-index:2147483647', 'padding:10px 18px', 'border-radius:999px',
        'font:500 14px/1.4 system-ui, sans-serif', 'color:#fff',
        'box-shadow:0 4px 16px rgba(0,0,0,.28)', 'transition:opacity .4s',
        'pointer-events:none',
      ].join(';');
      (document.body || document.documentElement).appendChild(toastEl);
    }
    toastEl.style.background = kind === 'error' ? '#d93025' : kind === 'busy' ? '#5f6368' : '#1a73e8';
    toastEl.textContent = text;
    toastEl.style.opacity = '1';
    clearTimeout(toastEl._fade);
    clearTimeout(toastEl._gone);
    if (!sticky) {
      toastEl._fade = setTimeout(() => { if (toastEl) toastEl.style.opacity = '0'; }, 2200);
      toastEl._gone = setTimeout(() => { if (toastEl) toastEl.remove(); }, 2700);
    }
  }

  // ---------- كشف زر النسخ (بنيوي مستقل عن اللغة + حراس المسار) ----------

  function isCopyButton(ev) {
    // مسار التركيب كاملًا: يعبر حدود Shadow DOM (أزرار كتل الشيفرة تعيش
    // داخل ظل code-block حيث يتوقف closest العادي)
    const path = ev.composedPath ? ev.composedPath() : [];
    const deepest = path[0] || ev.target;
    if (!(deepest instanceof Element)) return null;
    const inPath = (tag) => path.some((n) => n && n.tagName === tag);
    // لا نعترض نسخ كتل الشيفرة ولا أي زر داخل محتوى الرد — شريط الإجراءات
    // خارج message-content (تحقق مباشر في DOM الحقيقي)
    if (inPath('CODE-BLOCK') || inPath('PRE') || inPath('MESSAGE-CONTENT')) return null;
    // حاوية الرد عبر المسار أولًا (مستقبلًا قد ينتقل الزر إلى ظل مخصص)
    const container = path.find((n) => n instanceof Element && n.tagName === 'MODEL-RESPONSE')
      || deepest.closest('model-response');
    if (!container) return null;
    const btn = deepest.closest('button, [role="button"]');
    if (!btn) return null;
    // كشف بنيوي: عنصر <copy-button> المخصص في بنية Gemini (مستقل عن اللغة)،
    // والتسميات احتياط لو غيّرت Google البنية
    const structural = inPath('COPY-BUTTON');
    const label = (btn.getAttribute('aria-label') || '').trim().toLowerCase();
    if (!structural && !COPY_LABELS.has(label)) return null;
    return { btn, container };
  }

  // ---------- المنسّق السريع ثنائي المراحل ----------

  // job عنصر واحد: (القراءات المطلوب تحديثها، الحذوفات)
  function jobForElement(el) {
    const st = el.style;
    if (!st || !st.length) return null;
    const toClear = [];
    const toRead = [];
    for (let i = 0; i < st.length; i++) {
      const k = st.item(i);
      if (CLEAR_SET.has(k)) toClear.push(k);
      else toRead.push(k);
    }
    let kv = [];
    if (toRead.length) {
      // القراءات الوحيدة هنا — كلها قبل أي كتابة في المرحلة 2
      const cs = window.getComputedStyle(el);
      for (const k of toRead) {
        const v = cs.getPropertyValue(k);
        if (v && st.getPropertyValue(k) !== v) kv.push([k, v]);
      }
    }
    return (kv.length || toClear.length) ? [el, kv, toClear] : null;
  }

  // المرحلة 1: جمع كل (عنصر، قراءات، حذوفات) — لا كتابة بين القراءات
  function collectInlineJobs(root) {
    const jobs = [];
    let styledCount = 0;
    const consider = (el) => {
      if (el.closest('.katex')) return; // تخطٍ كامل مطابق للحزمة
      const job = jobForElement(el);
      if (job) jobs.push(job);
      if (el.style && el.style.length) styledCount++;
    };
    if (root.hasAttribute('style')) consider(root);
    // التصفية في محرك CSS: عناصر KaTeX (آلافها في الردود الرياضية) لا تصل
    // إلى جافاسكربت أصلًا
    for (const el of root.querySelectorAll('[style]:not(.katex, .katex *)')) consider(el);
    return { jobs, styledCount };
  }

  // المرحلة 2: تطبيق الكتابات والحذوفات دفعة واحدة — لا قراءة بعدها
  function applyInlineJobs(jobs) {
    let writes = 0;
    for (const [el, kv, toClear] of jobs) {
      for (const [k, v] of kv) { el.style.setProperty(k, v); writes++; }
      for (const k of toClear) { el.style.removeProperty(k); writes++; }
    }
    return writes;
  }

  function absolutize(clone) {
    clone.querySelectorAll('a[href]').forEach((a) => {
      try { a.setAttribute('href', a.href); } catch (_) {}
    });
    clone.querySelectorAll('img[src]').forEach((img) => {
      try { img.setAttribute('src', img.src); } catch (_) {}
    });
  }

  // بعد المرحلتين (بلا قراءات) — لا تدخل في عدّاد العناصر المنمّطة
  function applyCodeWhiteSpace(clone) {
    clone.querySelectorAll('pre, code').forEach((el) => {
      if (!el.style.whiteSpace) el.style.whiteSpace = 'pre-wrap';
    });
  }

  // ---------- تحويل DOM إلى Markdown نظيف لـ text/plain ----------
  // (بديل clone.innerText الذي يسقط الروابط وعلامات التنسيق ويقرأ طبقات
  //  KaTeX البصرية المتكسرة — كل ذلك بلا أي جولة تخطيط)

  const SKIP_MD_SELECTOR = [
    'mat-icon', '.material-icons', '.google-symbols',
    '.cdk-visually-hidden', '.sr-only', '.table-footer',
    'script', 'style', 'noscript', 'svg',
  ].join(', ');

  function extractLatex(el) {
    const attr = el.getAttribute('data-math');
    if (attr && attr.trim()) return attr.trim();
    const ann = el.querySelector('annotation[encoding="application/x-tex"]');
    if (ann && ann.textContent && ann.textContent.trim()) return ann.textContent.trim();
    // احتياط أخير: تعليق MathML بلا سمة encoding — بدل ضياع المعادلة صمتًا
    const ann2 = el.querySelector('.katex-mathml annotation');
    if (ann2 && ann2.textContent && ann2.textContent.trim()) return ann2.textContent.trim();
    return null;
  }

  function wrapInlineCode(text) {
    if (!text) return '';
    const runs = text.match(/`+/g);
    const fence = '`'.repeat(runs ? Math.max(...runs.map((r) => r.length)) + 1 : 1);
    const needsPad = text.startsWith('`') || text.endsWith('`')
      || (text.startsWith(' ') && text.endsWith(' ') && text.trim().length > 0);
    const pad = needsPad ? ' ' : '';
    return `${fence}${pad}${text}${pad}${fence}`;
  }

  function wrapInlineEmphasis(raw, marker) {
    if (!raw || !raw.trim()) return raw || '';
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const core = raw.slice(lead.length, raw.length - trail.length);
    return `${lead}${marker}${core}${marker}${trail}`;
  }

  function domToMarkdown(root) {
    const fencedBlocks = [];
    const stashFenced = (block) => {
      const idx = fencedBlocks.length;
      fencedBlocks.push(block);
      return `\n\n\u0000GFC_BLOCK_${idx}\u0000\n\n`;
    };

    const serializeChildren = (el, ctx) => {
      let out = '';
      for (const child of el.childNodes) out += walk(child, ctx);
      return out;
    };

    const serializeCodeBlock = (el) => {
      let lang = '';
      const header = el.querySelector('.code-block-decoration');
      if (header) {
        for (const sp of header.querySelectorAll('span')) {
          const t = sp.textContent.trim();
          // نقبل أسماء اللغات البرمجية فقط لا التسميات العامة
          if (t && /^[a-z0-9_+#.-]+$/i.test(t)) { lang = t.toLowerCase(); break; }
        }
      }
      const codeEl = el.querySelector('pre code, code[data-test-id="code-content"]')
        || el.querySelector('pre')
        || el.querySelector('code');
      if (!lang && codeEl) {
        const m = (codeEl.className || '').match(/\blanguage-([a-z0-9_+#.-]+)/i);
        if (m) lang = m[1].toLowerCase();
      }
      let code = (codeEl ? codeEl.textContent : el.textContent).replace(/\r\n?/g, '\n');
      if (code.endsWith('\n')) code = code.slice(0, -1);
      const runs = code.match(/`{3,}/g);
      const fence = '`'.repeat(runs ? Math.max(...runs.map((r) => r.length)) + 1 : 3);
      return stashFenced(`${fence}${lang}\n${code}\n${fence}`);
    };

    const serializeTable = (table) => {
      const rows = [];
      for (const tr of table.querySelectorAll('tr')) {
        const cells = [];
        for (const cell of tr.children) {
          if (cell.tagName !== 'TH' && cell.tagName !== 'TD') continue;
          const txt = serializeChildren(cell, { inTable: true, listDepth: 0 })
            .replace(/\u0000GFC_BLOCK_(\d+)\u0000/g, (_, i) => fencedBlocks[i])
            .replace(/\s*\n+\s*/g, '<br>')
            .replace(/\|/g, '\\|')
            .trim();
          cells.push(txt);
        }
        if (cells.length) rows.push(cells);
      }
      if (!rows.length) return '';
      const cols = Math.max(...rows.map((r) => r.length));
      const padRow = (r) => {
        const copy = r.slice();
        while (copy.length < cols) copy.push('');
        return `| ${copy.join(' | ')} |`;
      };
      const sep = `| ${Array(cols).fill('---').join(' | ')} |`;
      return `\n\n${[padRow(rows[0]), sep, ...rows.slice(1).map(padRow)].join('\n')}\n\n`;
    };

    const serializeList = (listEl, ctx) => {
      const ordered = listEl.tagName === 'OL';
      let num = ordered ? (parseInt(listEl.getAttribute('start') || '1', 10) || 1) : 1;
      const indent = '  '.repeat(ctx.listDepth);
      const items = [];
      for (const child of listEl.children) {
        if (child.tagName !== 'LI') continue;
        const marker = ordered ? `${num++}. ` : '* ';
        const subCtx = { ...ctx, listDepth: ctx.listDepth + 1 };
        const raw = serializeChildren(child, subCtx)
          .replace(/[ \t]+$/gm, '')
          .replace(/\n{3,}/g, '\n\n')
          .trim();
        if (!raw) continue;
        const lines = raw.split('\n');
        const first = `${indent}${marker}${lines[0]}`;
        const rest = lines.slice(1).map((line) => {
          if (!line.trim()) return '';
          if (line.startsWith(indent + '  ')) return line;
          return `${indent}  ${line}`;
        });
        items.push([first, ...rest].join('\n'));
      }
      if (!items.length) return '';
      return ctx.listDepth === 0 ? `\n\n${items.join('\n')}\n\n` : `\n${items.join('\n')}`;
    };

    const walk = (node, ctx) => {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.nodeValue.replace(/[\t\n\r ]+/g, ' ');
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return '';
      const el = node;
      if (el.matches(SKIP_MD_SELECTOR)) return '';

      // الرياضيات: نأخذ المصدر LaTeX ونمنع المشي في طبقات KaTeX البصرية
      const isBlockMath = el.classList.contains('math-block') || el.classList.contains('katex-display');
      const isInlineMath = el.classList.contains('math-inline') || el.classList.contains('katex');
      if (isBlockMath || isInlineMath) {
        const tex = extractLatex(el);
        if (!tex) return '';
        if (isBlockMath) {
          if (ctx.inTable) return `$$${tex}$$`;
          return stashFenced(tex.includes('\n') ? `$$\n${tex}\n$$` : `$$${tex}$$`);
        }
        return `$${tex}$`;
      }

      const tag = el.tagName;

      // كتل الشيفرة
      if (tag === 'CODE-BLOCK' || el.classList.contains('code-block') || tag === 'PRE') {
        return serializeCodeBlock(el);
      }

      // الجداول والقوائم
      if (tag === 'TABLE') return serializeTable(el);
      if (tag === 'UL' || tag === 'OL') return serializeList(el, ctx);

      // العناوين والفقرات والكتل
      if (/^H[1-6]$/.test(tag)) {
        const text = serializeChildren(el, ctx).trim();
        return text ? `\n\n${'#'.repeat(Number(tag[1]))} ${text}\n\n` : '';
      }
      if (tag === 'P') {
        const text = serializeChildren(el, ctx).trim();
        return text ? `\n\n${text}\n\n` : '';
      }
      if (tag === 'BLOCKQUOTE') {
        const text = serializeChildren(el, ctx).trim();
        if (!text) return '';
        return `\n\n${text.split('\n').map((l) => (l.trim() ? `> ${l}` : '>')).join('\n')}\n\n`;
      }
      if (tag === 'HR') return '\n\n---\n\n';
      if (tag === 'BR') return ctx.inTable ? '<br>' : '\n';

      // التنسيق المضمّن
      if (tag === 'CODE') return wrapInlineCode(el.textContent);
      if (tag === 'STRONG' || tag === 'B') return wrapInlineEmphasis(serializeChildren(el, ctx), '**');
      if (tag === 'EM' || tag === 'I') return wrapInlineEmphasis(serializeChildren(el, ctx), '*');
      if (tag === 'DEL' || tag === 'S') return wrapInlineEmphasis(serializeChildren(el, ctx), '~~');
      if (tag === 'A') {
        const href = (el.getAttribute('href') || '').trim();
        const text = serializeChildren(el, ctx).trim();
        if (!href) return text;
        const safeHref = href.replace(/\(/g, '%28').replace(/\)/g, '%29');
        return `[${text || href}](${safeHref})`;
      }
      if (tag === 'IMG') {
        const src = (el.getAttribute('src') || '').trim();
        const alt = (el.getAttribute('alt') || '').trim();
        return src ? `![${alt}](${src})` : alt;
      }

      return serializeChildren(el, ctx);
    };

    let md = walk(root, { inTable: false, listDepth: 0 })
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // استعادة كتل الشيفرة والمعادلات الكتلية موضعها (مع مراعاة الإزاحة)
    md = md.replace(/^([ \t]*)\u0000GFC_BLOCK_(\d+)\u0000/gm, (_, pad, i) =>
      pad ? fencedBlocks[i].split('\n').map((l) => (l ? pad + l : l)).join('\n') : fencedBlocks[i]
    );
    return md;
  }

  function buildStyledPayload(content) {
    const clone = content.cloneNode(true);
    clone.querySelectorAll('button, input, .hide-from-message-actions').forEach((n) => n.remove());
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    absolutize(clone);
    // نص Markdown يُستخرج من DOM مباشرة قبل الإلحاق — بلا أي جولة تخطيط
    const md = domToMarkdown(clone);

    // حاوية إخفاء خارج الشاشة: أنماط الإخفاء على الحاوية لا تدخل الحمولة،
    // وopacity:0 صمّامة إضافية إن ورث السلف transform/contain
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-99999px;top:0;pointer-events:none;opacity:0';
    holder.style.width = content.getBoundingClientRect().width + 'px';
    holder.setAttribute('aria-hidden', 'true');
    holder.appendChild(clone);
    // بجوار العنصر الأصلي في نفس الأب (نفس نطاق الأجداد) — كما تفعل حزمة Gemini
    (content.parentElement || document.body).insertBefore(holder, content.nextSibling);

    try {
      const { jobs, styledCount } = collectInlineJobs(clone);
      const plain = md || clone.innerText; // احتياط فقط لمحتوى غير تقليدي
      const writes = applyInlineJobs(jobs);
      applyCodeWhiteSpace(clone);
      const html = clone.outerHTML; // نظيفة: بلا أنماط الإخفاء ولا aria-hidden
      return { html, plain, stats: { styledElements: styledCount, writes } };
    } finally {
      holder.remove();
    }
  }

  // ---------- النسخ: بناء متزامن ثم كتابة غير متزامنة ----------
  // onBuilt يُناد بعد انتهاء البناء الثقيل وقبل الكتابة للحافظة — هناك
  // وحده يصح أن يظهر إشعار «جارٍ النسخ» (انتظر نظام الحافظة فقط)

  async function fastCopy(content, onBuilt) {
    const built = buildStyledPayload(content);
    if (onBuilt) onBuilt(built);

    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([built.plain], { type: 'text/plain' }),
          'text/html': new Blob([built.html], { type: 'text/html' }),
        }),
      ]);
      return { stats: built.stats, plain: built.plain, mode: 'rich' };
    }
    await navigator.clipboard.writeText(built.plain);
    return { stats: built.stats, plain: built.plain, mode: 'text' };
  }

  function legacyTextCopy(plain) {
    const ta = document.createElement('textarea');
    ta.value = plain;
    ta.style.cssText = 'position:fixed;left:-99999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { return document.execCommand('copy'); } finally { ta.remove(); }
  }

  window.addEventListener(
    'click',
    (ev) => {
      // مخرج للمستخدم: Shift+Click يمرر النسخ لمسار Gemini الأصلي
      // (نص Markdown الخام في text/plain)
      if (ev.shiftKey) return;
      const hit = isCopyButton(ev);
      if (!hit) return; // لا علاقة لنا — مسار Gemini الأصلي
      if (busy.active) { ev.stopImmediatePropagation(); ev.preventDefault(); return; }

      // عتبة التدخل: الردود الصغيرة يكفيها مسار Gemini الأصلي
      const content = hit.container.querySelector('message-content') || hit.container;
      const count = content.getElementsByTagName('*').length;
      if (count < MIN_ELEMENTS) return;
      // حماية من الأصداف: الردود البعيدة جدًا يُبقي Gemini هيكلها بلا نص —
      // نسخها فارغ في كلا المسارين، فنترك مسار Gemini الأصلي يتصرف
      if (content.textContent.trim().length < MIN_TEXT) return;

      // قرار الاعتراض بعد تأكدنا أن لدينا بديلًا كاملًا — ثم نبدأ فورًا
      // (مهمة النقر نفسها: fastCopy دالة async فالتقاط استثناءاتها المتزامنة
      // يتم في الوعد، والكتابة للحافظة تحدث في سلسلة التفعيل نفسها)
      ev.stopImmediatePropagation();
      ev.preventDefault();
      busy.active = true;
      const runId = ++busy.seq;
      const t0 = performance.now();
      let expired = false;      // صمام الأمان أطلق؟ لا تُعرض نتائج متأخرة بعده
      let builtPlain = null;    // ماركداون البناء الناجح — يُعاد استخدامه في الـcatch
      let busyTimer = null;
      // صمام أمان إن تعطل المسار كليًا (30 ثانية) — مرتبط برقم العملية
      const clearTimers = () => {
        clearTimeout(watchdog);
        if (busyTimer) { clearTimeout(busyTimer); busyTimer = null; }
      };
      const watchdog = setTimeout(() => {
        if (busy.seq === runId && busy.active) {
          expired = true;
          busy.active = false;
          clearTimers();
          toast(T.failed, 'error');
        }
      }, 30000);

      fastCopy(content, (built) => {
        builtPlain = built.plain;
        // بعد البناء الثقيل: مؤقّت «جارٍ النسخ» لمرحلة الحافظة فقط —
        // لا يمكنه العمل أثناء الحجب المتزامن فلا ومضة زائفة
        busyTimer = setTimeout(() => {
          if (!expired && busy.seq === runId && busy.active) toast(T.busy, 'busy', true);
        }, 150);
      })
        .then(({ stats, mode }) => {
          clearTimers();
          if (expired || busy.seq !== runId) return;
          toast(T.done(Math.round(performance.now() - t0), stats.styledElements, mode === 'text'));
        })
        .catch(async (err) => {
          clearTimers();
          if (expired || busy.seq !== runId) return;
          console.error(T.errRich, err);
          try {
            const plain = builtPlain ?? content.innerText;
            try {
              await navigator.clipboard.writeText(plain);
              if (busy.seq === runId) toast(T.textOnlyFallback);
            } catch (_) {
              if (legacyTextCopy(plain)) {
                if (busy.seq === runId) toast(T.textOnly);
              } else if (busy.seq === runId) toast(T.failed, 'error');
            }
          } catch (err2) {
            console.error(T.errFallback, err2);
            if (busy.seq === runId) toast(T.failed, 'error');
          }
        })
        .finally(() => {
          if (busy.seq === runId && !expired) busy.active = false;
        });
    },
    { capture: true }
  );

  console.info(T.ready(window.__gfcVersion));
})();
