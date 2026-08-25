// منطق التطبيق: عرض المحتوى من case-data.js + إدارة التنقّل بين المراحل + نظام الحركة (Motion).
// لا تحتوي هذا الملف على أي بيانات خاصة بالحالة — كل المحتوى القابل للتغيير في case-data.js.
// منطق التنقل نفسه (goToStep / hash routing) لم يتغيّر؛ طبقة العرض والحركة فقط هي ما يتغيّر هنا.
// المرحلة الرابعة (renderStep4) لم تُمس إطلاقًا في هذه الجولة.

(function () {
  "use strict";

  var TOTAL_STEPS = 5;

  var ICONS = {
    check:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 12.5L9.5 18L20 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shield:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    pencil:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 20l1-4 11-11 3 3-11 11-4 1z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    money:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.6" stroke="currentColor" stroke-width="1.8"/></svg>',
    people:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="10" r="2.3" stroke="currentColor" stroke-width="1.8"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 14.2c2.5.3 4.5 2.5 4.5 5.8" stroke="currentColor" stroke-width="1.8"/></svg>',
    leaf:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M20 4c-9 0-14 5-14 12 0 2 1 4 1 4s2-8 8-10c-5 3-6 8-6 8s9-1 11-9c1-2 1-5 0-5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  };

  function listCheck(items) {
    return (
      '<ul class="list-check">' +
      items.map(function (t) { return "<li>" + ICONS.check + "<span>" + t + "</span></li>"; }).join("") +
      "</ul>"
    );
  }

  function listPlain(items) {
    return (
      '<ul class="list-plain">' +
      items.map(function (t) { return "<li><span>· " + t + "</span></li>"; }).join("") +
      "</ul>"
    );
  }

  /* ===== عرض المرحلة 1: الحالة =====
     الترتيب: مسار (عنوان) → عنوان ثانوي (kicker) → نص سردي → صور → بطاقة الرقم → سؤال ختامي (نص عادٍ) */
  function renderStep1(data) {
    var imagesHtml = data.images
      .map(function (img) {
        return (
          '<figure>' +
          '<img src="' + img.src + '" alt="' + img.alt + '" loading="lazy" />' +
          "<figcaption>" +
          '<p class="sub-block-title">' + img.title + "</p>" +
          '<p class="image-caption">' + img.description + "</p>" +
          "</figcaption>" +
          "</figure>"
        );
      })
      .join("");

    return (
      '<h2 class="step1-title">مسار</h2>' +
      '<p class="step1-subtitle">' + data.kicker + "</p>" +
      '<p class="narrative-text">' + data.narrative + "</p>" +
      '<div class="image-row">' + imagesHtml + "</div>" +
      '<div class="card impact-card">' +
        '<div class="icon">' + ICONS.money + "</div>" +
        '<div class="value">' + data.stat.value + "</div>" +
        '<div class="title">' + data.stat.title + "</div>" +
        '<div class="desc">' + data.stat.description + "</div>" +
      "</div>" +
      '<p class="plain-statement">' + data.question + "</p>"
    );
  }

  /* ===== عرض المرحلة 2: المتطلبات / Design Brief =====
     "أين يبدأ دور مسار" أصبحت الكارد الأساسي البارز، و"ما يعالجه الترميم" كارد مرافق أصغر
     يحتوي أيضًا توضيح التكلفة، ويتضح أكثر عند hover. السؤال الختامي أصبح نصًا عاديًا. */
  function renderStep2(data) {
    return (
      '<h2 class="step-heading">' + data.heading + "</h2>" +
      '<p class="narrative-text">' + data.intro + "</p>" +

      '<div class="grid-2">' +
        '<div class="card">' +
          '<h3 class="card-title">' + ICONS.people + "الأسرة</h3>" +
          listCheck(data.family) +
        "</div>" +
        '<div class="card">' +
          '<h3 class="card-title">' + ICONS.shield + "حالة المسكن</h3>" +
          listCheck(data.homeCondition) +
        "</div>" +
      "</div>" +

      '<div class="scope-cluster">' +
        '<div class="card scope-card is-student">' +
          '<h3 class="card-title is-student">' + ICONS.pencil + "أين يبدأ دور «مسار»؟</h3>" +
          listCheck(data.masarScope) +
        "</div>" +
        '<div class="card scope-card is-approved">' +
          '<h3 class="card-title is-approved">' + ICONS.shield + "ما يعالجه الترميم</h3>" +
          '<div class="scope-card-body">' +
            '<p class="scope-desc">' + data.renovationScope + "</p>" +
            '<p class="budget-note">' + data.costNote + "</p>" +
          "</div>" +
        "</div>" +
      "</div>" +

      '<p class="plain-statement">' + data.question + "</p>"
    );
  }

  /* ===== عرض المرحلة 3: كيف يعمل مسار =====
     الخطوات الثلاث أصبحت كروتًا مستقلة تتفاعل مع hover. الملاحظة أصبحت نصًا هادئًا خارج أي كارد. */
  function renderStep3(data) {
    var stepsHtml = data.steps
      .map(function (s, idx) {
        return (
          '<div class="card process-step">' +
            '<div class="num">' + (idx + 1) + "</div>" +
            '<div class="body"><h3>' + s.title + "</h3><p>" + s.description + "</p></div>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<h2 class="step-heading">' + data.heading + "</h2>" +
      '<div class="process-list">' + stepsHtml + "</div>" +
      '<p class="plain-note">' + data.callout + "</p>" +
      '<p class="plain-statement">' + data.question + "</p>"
    );
  }

  /* ===== عرض المرحلة 4: من المعالجة إلى الملاءمة =====
     غير مُعدَّلة إلا بالقدر اللازم لعرض صور الحالة الحقيقية والمقترح التصميمي
     بدل صندوق "Placeholder" المؤقت. */
  function renderDesignPlaceholder(sectionLabel) {
    return (
      '<div class="design-placeholder">' +
        '<div class="icon">' + ICONS.pencil + "</div>" +
        "<p>صورة/رندر المقترح التصميمي — " + sectionLabel + " — سيُضاف لاحقًا بعد اعتماد التصميم</p>" +
      "</div>"
    );
  }

  // لا تُستخدم كلمة "بعد" وحدها — المقترح تصوّر تصميمي ولم يُنفَّذ بعد.
  function renderCompareImages(images) {
    if (!images || !images.before || !images.proposed) return "";
    return (
      '<div class="compare-grid">' +
        '<figure class="compare-figure">' +
          '<img src="' + images.before.src + '" alt="' + images.before.alt + '" loading="lazy" />' +
          '<figcaption><p class="sub-block-title">الحالة قبل الترميم</p></figcaption>' +
        "</figure>" +
        '<figure class="compare-figure is-proposed">' +
          '<img src="' + images.proposed.src + '" alt="' + images.proposed.alt + '" loading="lazy" />' +
          '<figcaption><p class="sub-block-title">المقترح التصميمي عبر «مسار»</p></figcaption>' +
        "</figure>" +
      "</div>"
    );
  }

  function renderStep4Section(section) {
    var titleHtml = section.title ? '<p class="scope-desc"><strong>' + section.title + "</strong></p>" : "";
    var questionHtml = section.question ? '<div class="problem-callout">' + section.question + "</div>" : "";
    var alertHtml = section.alert ? '<div class="problem-callout">' + section.alert + "</div>" : "";
    var imagesHtml = section.images ? renderCompareImages(section.images) : renderDesignPlaceholder(section.label);

    return (
      '<div class="card">' +
        '<h3 class="card-title">' + ICONS.pencil + section.label + "</h3>" +
        titleHtml +
        questionHtml +
        imagesHtml +
        '<p class="sub-block-title">قرارات المصمم</p>' +
        listCheck(section.decisions) +
        '<p class="sub-block-title">القيمة التصميمية</p>' +
        listPlain(section.values) +
        alertHtml +
      "</div>"
    );
  }

  function renderStep4(data) {
    var sectionsHtml = data.sections.map(renderStep4Section).join("");
    return (
      '<h2 class="step-heading">' + data.heading + "</h2>" +
      '<p class="narrative-text">' + data.intro + "</p>" +
      sectionsHtml +
      '<p class="image-caption">' + data.placeholderNote + "</p>"
    );
  }

  /* ===== عرض المرحلة 5: الأثر =====
     نقاط متتالية بلا كروت بدل الشبكة القديمة، بترتيب: قيمة/عنوان قصير → عنوان تفسيري (إن وُجد) → وصف. */
  function renderStep5(data) {
    var pointsHtml = data.impact
      .map(function (c) {
        var primary = c.value || c.title;
        var secondaryHtml = c.value ? '<p class="impact-point-secondary">' + c.title + "</p>" : "";
        return (
          '<div class="impact-point">' +
            '<p class="impact-point-primary">' + primary + "</p>" +
            secondaryHtml +
            '<p class="impact-point-desc">' + c.description + "</p>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<h2 class="step-heading">' + data.heading + "</h2>" +
      '<p class="lead-statement">' + data.callout + "</p>" +
      '<div class="impact-points">' + pointsHtml + "</div>" +
      '<p class="closing-statement">' + data.closingStatement + "</p>"
    );
  }

  /* ===== تهيئة المحتوى (مرة واحدة عند التحميل) ===== */
  function renderAllSteps() {
    document.getElementById("step1-content").innerHTML = renderStep1(CASE_DATA.step1);
    document.getElementById("step2-content").innerHTML = renderStep2(CASE_DATA.step2);
    document.getElementById("step3-content").innerHTML = renderStep3(CASE_DATA.step3);
    document.getElementById("step4-content").innerHTML = renderStep4(CASE_DATA.step4);
    document.getElementById("step5-content").innerHTML = renderStep5(CASE_DATA.step5);
  }

  /* ============================================================
     نظام الحركة (Motion) — CSS تُبقي المحتوى مخفيًا افتراضيًا حتى
     يتولى Vanilla JS (Web Animations API المدمجة) كشفه، فلا يظهر أي
     Flash قبل بدء الحركة. يحترم prefers-reduced-motion بالكامل.
     ============================================================ */

  var REDUCE_MOTION = !!(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  // يمنع أي "flash" ناتج عن حركة سابقة منتهية ما زالت ماسكة قيمتها (fill:both)
  // من زيارة سابقة لنفس المرحلة، قبل بدء حركة جديدة على نفس العنصر.
  function cancelPriorAnimations(el) {
    if (el && typeof el.getAnimations === "function") {
      el.getAnimations().forEach(function (a) { a.cancel(); });
    }
  }

  // يعرض العنصر فورًا بلا حركة (تُستخدم مع prefers-reduced-motion، لأن العنصر
  // مخفي افتراضيًا عبر CSS إلى أن يتولى JS كشفه بأحد الأسلوبين).
  function revealInstant(el) {
    if (!el) return;
    cancelPriorAnimations(el);
    el.style.opacity = "1";
    el.style.transform = "none";
  }

  // بعض العناصر (حاويات مثل .image-row/.process-list، أو فقرات تحتوي أجزاء
  // reveal داخلية مثل السرد والعنوان) هي نفسها مخفية افتراضيًا عبر CSS لأنها
  // طفل مباشر لحاوية المرحلة، لكن حركة الكشف الفعلية تُطبَّق على أبنائها فقط.
  // هذه الدالة تُعيد العنصر (الحاوية نفسها) لحالته الطبيعية فورًا بلا حركة،
  // حتى لا تُخفي شفافيتُها (opacity:0) أبناءها المتحركين رغم اكتمال حركتهم.
  function revealWrapperOnly(el) {
    if (!el) return;
    el.style.opacity = "1";
    el.style.transform = "none";
  }

  function fadeUp(el, opts) {
    if (!el) return Promise.resolve();
    opts = opts || {};
    if (REDUCE_MOTION || typeof el.animate !== "function") {
      revealInstant(el);
      return Promise.resolve();
    }
    cancelPriorAnimations(el);
    var anim = el.animate(
      [
        { opacity: 0, transform: "translateY(" + (opts.distance || 14) + "px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      {
        duration: opts.duration || 400,
        delay: opts.delay || 0,
        easing: "cubic-bezier(.22,.61,.36,1)",
        fill: "both"
      }
    );
    return anim.finished ? anim.finished.catch(function () {}) : Promise.resolve();
  }

  // تقسيم نص إلى كلمات (تُستخدم لعنوان المرحلة الثانية فقط — نص قصير لا يتشوّه).
  function wrapWords(el) {
    if (!el) return [];
    if (el.getAttribute("data-words-ready") === "1") {
      return Array.prototype.slice.call(el.querySelectorAll(".reveal-word"));
    }
    var text = el.textContent;
    var html = text
      .split(/(\s+)/)
      .map(function (token) {
        if (!token) return "";
        if (/^\s+$/.test(token)) return token;
        return '<span class="reveal-word">' + token + "</span>";
      })
      .join("");
    el.innerHTML = html;
    el.setAttribute("data-words-ready", "1");
    return Array.prototype.slice.call(el.querySelectorAll(".reveal-word"));
  }

  // تقسيم نص إلى "أجزاء" (جمل/عبارات عند الفواصل ونقاط الوقف) — لا تقسيم على
  // مستوى الكلمة المفردة، بلا typewriter، ومناسب لفقرة سردية عربية طويلة.
  function wrapTextChunks(el) {
    if (!el) return [];
    if (el.getAttribute("data-chunks-ready") === "1") {
      return Array.prototype.slice.call(el.querySelectorAll(".reveal-chunk"));
    }
    var text = el.textContent;
    var parts = text.split(/(?<=[.،,])\s+/).filter(function (p) { return p.trim().length; });
    if (parts.length < 2) parts = [text];
    var html = parts
      .map(function (p, i) {
        var space = i < parts.length - 1 ? " " : "";
        return '<span class="reveal-chunk">' + p + "</span>" + space;
      })
      .join("");
    el.innerHTML = html;
    el.setAttribute("data-chunks-ready", "1");
    return Array.prototype.slice.call(el.querySelectorAll(".reveal-chunk"));
  }

  function playSequentialReveal(items, gapMs, durationMs) {
    if (!items || !items.length) return Promise.resolve();
    if (REDUCE_MOTION) {
      items.forEach(revealInstant);
      return Promise.resolve();
    }
    var last = null;
    items.forEach(function (w, i) {
      if (typeof w.animate !== "function") return;
      cancelPriorAnimations(w);
      last = w.animate(
        [
          { opacity: 0, transform: "translateY(4px)" },
          { opacity: 1, transform: "translateY(0)" }
        ],
        { duration: durationMs, delay: i * gapMs, easing: "ease-out", fill: "both" }
      );
    });
    return last && last.finished ? last.finished.catch(function () {}) : Promise.resolve();
  }

  function nudgeCta() {
    var btn = document.getElementById("btn-next");
    if (!btn || REDUCE_MOTION || typeof btn.animate !== "function") return;
    cancelPriorAnimations(btn);
    btn.animate(
      [
        { opacity: .5, transform: "translateY(6px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      { duration: 260, easing: "ease-out", fill: "both" }
    );
  }

  var STAGGER_GAP = 110;

  function isNestedStaggerGroup(el) {
    return (
      el.classList.contains("process-list") ||
      el.classList.contains("impact-grid") ||
      el.classList.contains("impact-points")
    );
  }

  // حركة دخول عامة لعناصر مرحلة: كل عنصر مباشر داخل الحاوية يدخل بترتيب.
  // الحاويات المعروفة بأنها تضم عناصر متعددة (خطوات مسار / نقاط الأثر) تُعامل
  // خصيصًا بحيث تظهر عناصرها الداخلية واحدًا تلو الآخر لا كوحدة واحدة.
  function staggerChildren(containerEl, startIndex, startDelay) {
    if (!containerEl) return Promise.resolve();
    startIndex = startIndex || 0;
    startDelay = startDelay || 0;

    var children = Array.prototype.slice.call(containerEl.children).slice(startIndex);
    if (!children.length) return Promise.resolve();

    if (REDUCE_MOTION) {
      children.forEach(function (child) {
        if (isNestedStaggerGroup(child)) {
          revealWrapperOnly(child);
          Array.prototype.slice.call(child.children).forEach(revealInstant);
        } else {
          revealInstant(child);
        }
      });
      return Promise.resolve();
    }

    var promises = [];
    var runningDelay = startDelay;

    children.forEach(function (child) {
      if (isNestedStaggerGroup(child)) {
        revealWrapperOnly(child);
        var inner = Array.prototype.slice.call(child.children);
        inner.forEach(function (grandchild, gi) {
          promises.push(fadeUp(grandchild, { delay: runningDelay + gi * 110, duration: 380 }));
        });
        runningDelay += Math.max(1, inner.length) * 110;
      } else {
        promises.push(fadeUp(child, { delay: runningDelay, duration: 400 }));
        runningDelay += STAGGER_GAP;
      }
    });

    return Promise.all(promises);
  }

  // ===== المرحلة 1: إيقاع سردي خاص =====
  // مسار (سريع) → العنوان الثانوي (سريع) → النص السردي (بطيء، reveal تدريجي
  // على مستوى الجمل) → الصور → بطاقة الرقم → السؤال الختامي → CTA.
  function playStep1Intro() {
    var root = document.getElementById("step1-content");
    if (!root) return;

    var title = root.querySelector(".step1-title");
    var subtitle = root.querySelector(".step1-subtitle");
    var narrative = root.querySelector(".narrative-text");
    var imageRow = root.querySelector(".image-row");
    var statCard = root.querySelector(".impact-card");
    var question = root.querySelector(".plain-statement");

    if (REDUCE_MOTION) {
      [title, subtitle].forEach(revealInstant);
      revealWrapperOnly(narrative);
      revealWrapperOnly(imageRow);
      var imgs = imageRow ? Array.prototype.slice.call(imageRow.children) : [];
      imgs.forEach(revealInstant);
      revealInstant(statCard);
      revealInstant(question);
      return;
    }

    fadeUp(title, { duration: 300, delay: 0, distance: 10 });
    fadeUp(subtitle, { duration: 300, delay: 130, distance: 8 });

    // الفقرة/الحاوية نفسها تُكشف فورًا؛ حركة الكشف الفعلية مؤجَّلة على أجزائها/أبنائها
    // (بعد wait أدناه) — لذا يجب تثبيت تلك الأجزاء عند opacity:0 صراحةً الآن
    // حتى لا تظهر بلا حركة خلال فترة الانتظار قبل أن يبدأ تحريكها فعليًا.
    revealWrapperOnly(narrative);
    revealWrapperOnly(imageRow);

    var narrativeChunks = narrative ? wrapTextChunks(narrative) : [];
    narrativeChunks.forEach(function (c) { c.style.opacity = "0"; });

    var pendingImages = imageRow ? Array.prototype.slice.call(imageRow.children) : [];
    pendingImages.forEach(function (fig) { fig.style.opacity = "0"; });

    var chunkGap = narrativeChunks.length
      ? Math.max(380, Math.min(900, Math.round(2200 / narrativeChunks.length)))
      : 0;
    var narrativeStart = 380;

    wait(narrativeStart)
      .then(function () { return playSequentialReveal(narrativeChunks, chunkGap, 480); })
      .then(function () {
        var last;
        pendingImages.forEach(function (img, i) {
          last = fadeUp(img, { duration: 360, delay: i * 90, distance: 12 });
        });
        return last || Promise.resolve();
      })
      .then(function () { return fadeUp(statCard, { duration: 420, delay: 60, distance: 14 }); })
      .then(function () { return fadeUp(question, { duration: 400, delay: 120, distance: 10 }); })
      .then(function () { nudgeCta(); });
  }

  // ===== المرحلة 2: عنوان رئيسي أبطأ (كلمة-كلمة، نص قصير) ثم بقية البطاقات بسرعة طبيعية =====
  function playStep2Intro() {
    var root = document.getElementById("step2-content");
    if (!root) return;

    var heading = root.querySelector(".step-heading");

    if (REDUCE_MOTION) {
      revealWrapperOnly(heading);
      staggerChildren(root, 1, 0);
      return;
    }

    revealWrapperOnly(heading);
    var headingWords = heading ? wrapWords(heading) : [];
    var gap = headingWords.length
      ? Math.max(150, Math.min(300, Math.round(1400 / headingWords.length)))
      : 0;

    playSequentialReveal(headingWords, gap, 380).then(function () {
      staggerChildren(root, 1, 90);
      nudgeCta();
    });
  }

  // ===== المرحلة 4: نظام الحركة العام + تسلسل خاص فقط لصور كل قسم =====
  // الكارد يدخل كوحدة كما في بقية المراحل، وبعد ذلك (وليس بدلًا منه) تظهر
  // صورة "الحالة قبل الترميم" ثم صورة "المقترح التصميمي" بتأخير بسيط، قبل أن
  // يظهر نص "قرارات المصمم" و"القيمة التصميمية" — دون المساس ببقية نظام الحركة.
  function playStep4Intro() {
    var root = document.getElementById("step4-content");
    if (!root) return;

    var children = Array.prototype.slice.call(root.children);

    if (REDUCE_MOTION) {
      children.forEach(function (child) {
        revealInstant(child);
        var grid = child.querySelector ? child.querySelector(".compare-grid") : null;
        if (grid) {
          revealWrapperOnly(grid);
          Array.prototype.slice.call(grid.children).forEach(revealInstant);
        }
      });
      return;
    }

    var promises = [];
    var runningDelay = 0;

    children.forEach(function (child) {
      var grid = child.querySelector ? child.querySelector(".compare-grid") : null;

      promises.push(fadeUp(child, { delay: runningDelay, duration: 400 }));

      if (grid) {
        var figures = Array.prototype.slice.call(grid.children);
        revealWrapperOnly(grid);
        figures.forEach(function (fig) { fig.style.opacity = "0"; });

        var imgStart = runningDelay + 200;
        figures.forEach(function (fig, i) {
          promises.push(fadeUp(fig, { delay: imgStart + i * 260, duration: 380, distance: 12 }));
        });

        runningDelay = imgStart + Math.max(1, figures.length) * 260 + 180;
      } else {
        runningDelay += STAGGER_GAP;
      }
    });

    Promise.all(promises).then(function () { nudgeCta(); });
  }

  // ===== المراحل 3 و5: نظام الحركة العام فقط =====
  function playGenericIntro(step) {
    var root = document.getElementById("step" + step + "-content");
    staggerChildren(root, 0, 0);
    nudgeCta();
  }

  function runStepEntrance(step) {
    if (step === 1) return playStep1Intro();
    if (step === 2) return playStep2Intro();
    if (step === 4) return playStep4Intro();
    return playGenericIntro(step);
  }

  /* ===== إدارة التنقّل بين المراحل (غير مُعدَّلة منطقيًا) ===== */
  var currentStep = 1;
  var sections = {};
  var dots = {};
  var isFirstRender = true;

  function cacheDom() {
    for (var i = 1; i <= TOTAL_STEPS; i++) {
      sections[i] = document.querySelector('.step[data-step="' + i + '"]');
      dots[i] = document.querySelector('.dot[data-dot="' + i + '"]');
    }
  }

  function resetSectionAnim(el) {
    if (!el) return;
    el.classList.remove("step-anim-enter", "step-anim-enter-active", "step-anim-leave-active");
  }

  function updateChrome(step) {
    for (var i = 1; i <= TOTAL_STEPS; i++) {
      dots[i].classList.toggle("is-active", i === step);
      dots[i].classList.toggle("is-done", i < step);
    }

    document.getElementById("current-step-num").textContent = String(step);

    var backBtn = document.getElementById("btn-back");
    if (step === 1) {
      backBtn.setAttribute("hidden", "hidden");
    } else {
      backBtn.removeAttribute("hidden");
    }

    document.getElementById("btn-next-label").textContent = CASE_DATA.buttons[step];
  }

  function showStepImmediate(step) {
    for (var i = 1; i <= TOTAL_STEPS; i++) {
      resetSectionAnim(sections[i]);
      var isActive = i === step;
      sections[i].classList.toggle("is-active", isActive);
      sections[i].setAttribute("aria-hidden", String(!isActive));
    }
    document.getElementById("stepper").scrollTop = 0;
    runStepEntrance(step);
  }

  function animateStepSwap(oldStep, newStep) {
    var oldEl = sections[oldStep];
    var newEl = sections[newStep];
    if (!oldEl || !newEl) {
      showStepImmediate(newStep);
      return;
    }

    resetSectionAnim(oldEl);
    requestAnimationFrame(function () {
      oldEl.classList.add("step-anim-leave-active");
    });

    setTimeout(function () {
      oldEl.classList.remove("is-active", "step-anim-leave-active");
      oldEl.setAttribute("aria-hidden", "true");

      resetSectionAnim(newEl);
      newEl.classList.add("is-active", "step-anim-enter");
      newEl.setAttribute("aria-hidden", "false");
      document.getElementById("stepper").scrollTop = 0;

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          newEl.classList.remove("step-anim-enter");
          newEl.classList.add("step-anim-enter-active");
        });
      });

      runStepEntrance(newStep);
    }, 190);
  }

  function applyStepUI(step, previousStep) {
    updateChrome(step);

    if (isFirstRender) {
      isFirstRender = false;
      showStepImmediate(step);
      return;
    }

    if (previousStep === step) return;
    animateStepSwap(previousStep, step);
  }

  function goToStep(step, opts) {
    if (step < 1) step = 1;
    if (step > TOTAL_STEPS) step = TOTAL_STEPS;
    var previousStep = currentStep;
    currentStep = step;
    applyStepUI(step, previousStep);
    if (!opts || opts.updateHash !== false) {
      history.replaceState(null, "", "#step-" + step);
    }
  }

  function stepFromHash() {
    var match = /^#step-([1-5])$/.exec(window.location.hash);
    return match ? Number(match[1]) : 1;
  }

  function initNav() {
    document.getElementById("btn-next").addEventListener("click", function () {
      if (currentStep === TOTAL_STEPS) {
        goToStep(1);
      } else {
        goToStep(currentStep + 1);
      }
    });

    document.getElementById("btn-back").addEventListener("click", function () {
      goToStep(currentStep - 1);
    });

    window.addEventListener("hashchange", function () {
      goToStep(stepFromHash(), { updateHash: false });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderAllSteps();
    cacheDom();
    initNav();
    goToStep(stepFromHash());
  });
})();
