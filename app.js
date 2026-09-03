// منطق التطبيق: عرض المحتوى من case-data.js + إدارة التنقّل بين المراحل + نظام الحركة (Motion).
// لا تحتوي هذا الملف على أي بيانات خاصة بالحالة — كل المحتوى القابل للتغيير في case-data.js.
// منطق التنقل نفسه (goToStep / hash routing) لم يتغيّر في جوهره؛ طبقة العرض والحركة فقط هي ما يتغيّر هنا.
//
// ترتيب المراحل الحالي (6 مراحل):
// 1: الحالة  2: الترميم الفعلي  3: Design Brief  4: كيف يعمل مسار  5: من المعالجة إلى الملاءمة  6: الأثر

(function () {
  "use strict";

  var TOTAL_STEPS = 6;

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
     الترتيب: مسار (عنوان) → عنوان ثانوي (kicker) → نص سردي → صور →
     أبرز مظاهر التهالك (chips مختصرة) → سؤال ختامي (نص عادٍ) */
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

    var highlights = data.conditionHighlights;
    var chipsHtml = highlights.items
      .map(function (item) { return '<div class="condition-chip">' + item + "</div>"; })
      .join("");

    return (
      '<h2 class="step1-title">مسار</h2>' +
      '<p class="step1-subtitle">' + data.kicker + "</p>" +
      '<p class="narrative-text">' + data.narrative + "</p>" +
      '<div class="image-row">' + imagesHtml + "</div>" +
      '<h3 class="section-subheading">' + highlights.heading + "</h3>" +
      '<div class="condition-chips">' + chipsHtml + "</div>" +
      '<p class="plain-statement">' + data.question + "</p>"
    );
  }

  /* ===== عرض المرحلة 2: الترميم الفعلي =====
     عنوان صغير → عنوان رئيسي → مقدمة → 3 كروت صور بعد الترميم (تتابع) →
     عنوان فرعي "ماذا شمل الترميم؟" → 4 كروت أعمال (تتابع خفيف) → بطاقة التكلفة → سؤال انتقالي. */
  function renderPhotoCard(img) {
    return (
      '<div class="card photo-card">' +
        '<img src="' + img.src + '" alt="' + img.alt + '" loading="lazy" />' +
        '<h3 class="card-title">' + img.title + "</h3>" +
        '<p class="scope-desc">' + img.description + "</p>" +
      "</div>"
    );
  }

  // كل عنصر Accordion: صف قابل للنقر بالكامل (زر) + لوحة تفاصيل قابلة للطي.
  // تبدأ اللوحات مغلقة بصريًا فقط عند نجاح JS (عبر الصنف js)؛ بدون JS تبقى
  // اللوحات ضمن تدفق الصفحة الطبيعي وظاهرة بالكامل — راجع قاعدة CSS ‎.js .accordion-panel‎.
  function renderAccordionItem(group, index) {
    var headerId = "accordion-header-" + index;
    var panelId = "accordion-panel-" + index;
    return (
      '<div class="accordion-item">' +
        '<button type="button" class="accordion-trigger" id="' + headerId + '" aria-expanded="false" aria-controls="' + panelId + '">' +
          '<span class="accordion-title">' + group.title + "</span>" +
          '<span class="accordion-arrow" aria-hidden="true">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          "</span>" +
        "</button>" +
        '<div class="accordion-panel" id="' + panelId + '" role="region" aria-labelledby="' + headerId + '">' +
          '<div class="accordion-panel-inner">' + listCheck(group.items) + "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function renderStep2(data) {
    var photosHtml = data.images.map(renderPhotoCard).join("");
    var accordionHtml = data.workGroups.map(renderAccordionItem).join("");

    return (
      '<p class="step-eyebrow">' + data.kicker + "</p>" +
      '<h2 class="step-heading">' + data.heading + "</h2>" +
      '<p class="narrative-text">' + data.intro + "</p>" +
      '<div class="impact-grid photo-cards">' + photosHtml + "</div>" +
      '<h3 class="section-subheading">' + data.worksHeading + "</h3>" +
      '<p class="helper-note">' + data.worksHint + "</p>" +
      '<div class="accordion" id="works-accordion">' + accordionHtml + "</div>" +
      '<div class="card impact-card">' +
        '<div class="icon">' + ICONS.money + "</div>" +
        '<div class="value">' + data.cost.value + "</div>" +
        '<div class="title">' + data.cost.title + "</div>" +
        '<div class="desc">' + data.cost.description + "</div>" +
      "</div>" +
      '<p class="plain-statement">' + data.question + "</p>"
    );
  }

  /* ===== عرض المرحلة 3: المتطلبات / Design Brief — تصميم Brief Board =====
     عنوان + وصف → لوحتا معلومات خفيفتان (الأسرة / حالة المسكن) → عنصر ربط
     بصري بسيط → شريط خفيف "ما يعالجه الترميم" → اللوحة الرئيسية البارزة
     "أين يبدأ دور مسار؟" → سؤال ختامي. لا توجد تكلفة في هذه المرحلة. */
  function renderStep3(data) {
    return (
      '<h2 class="step-heading">' + data.heading + "</h2>" +
      '<p class="narrative-text">' + data.intro + "</p>" +

      '<div class="grid-2 brief-panels">' +
        '<div class="brief-panel">' +
          '<h3 class="card-title">' + ICONS.people + "الأسرة</h3>" +
          listCheck(data.family) +
        "</div>" +
        '<div class="brief-panel">' +
          '<h3 class="card-title">' + ICONS.shield + "حالة المسكن</h3>" +
          listCheck(data.homeCondition) +
        "</div>" +
      "</div>" +

      '<div class="brief-connector" aria-hidden="true">' +
        '<span class="brief-connector-line"></span>' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      "</div>" +

      '<div class="brief-strip">' +
        '<span class="brief-strip-label">ما يعالجه الترميم</span>' +
        '<p class="brief-strip-text">' + data.renovationScope + "</p>" +
      "</div>" +

      '<p class="brief-highlight-label">' + data.masarScopeLabel + "</p>" +
      '<div class="brief-highlight">' +
        '<h3 class="brief-highlight-title">أين يبدأ دور «مسار»؟</h3>' +
        listCheck(data.masarScope) +
      "</div>" +

      '<p class="plain-statement">' + data.question + "</p>"
    );
  }

  /* ===== عرض المرحلة 4: كيف يعمل مسار =====
     الخطوات الثلاث أصبحت كروتًا مستقلة تتفاعل مع hover. الملاحظة أصبحت نصًا هادئًا خارج أي كارد. */
  function renderStep4(data) {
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

  /* ===== عرض المرحلة 5: من المعالجة إلى الملاءمة — Tabs موحّدة =====
     3 مساحات (الصالة/المطبخ/السطح) كـTabs، كل مساحة بهيكل موحّد:
     اسم المساحة → مقارنة صور (قبل يمين / المقترح يسار في RTL) → صف
     "قرارات المصمم" (يمين) + "القيمة التصميمية" (يسار). لا تُستخدم كلمة
     "بعد" وحدها للمقترح — المقترح تصوّر تصميمي ولم يُنفَّذ فعليًا. */
  function renderSpaceCompare(space) {
    return (
      '<div class="compare-grid">' +
        '<figure class="compare-figure">' +
          '<img src="' + space.beforeImage.src + '" alt="' + space.beforeImage.alt + '" loading="lazy" />' +
          '<figcaption><p class="sub-block-title">قبل</p></figcaption>' +
        "</figure>" +
        '<figure class="compare-figure is-proposed">' +
          '<img src="' + space.proposedImage.src + '" alt="' + space.proposedImage.alt + '" loading="lazy" />' +
          '<figcaption><p class="sub-block-title">المقترح التصميمي عبر «مسار»</p></figcaption>' +
        "</figure>" +
      "</div>"
    );
  }

  function renderValueItems(values) {
    var itemsHtml = values
      .map(function (v) {
        var descHtml = v.description ? '<p class="value-item-desc">' + v.description + "</p>" : "";
        return (
          '<div class="value-item">' +
            '<p class="value-item-title">' + v.title + "</p>" +
            descHtml +
          "</div>"
        );
      })
      .join("");
    return '<div class="value-items">' + itemsHtml + "</div>";
  }

  function renderSpaceTab(space, index) {
    var activeAttrs = index === 0 ? ' is-active" aria-selected="true"' : '" aria-selected="false"';
    return (
      '<button type="button" class="space-tab' + activeAttrs +
        ' role="tab" id="space-tab-' + space.key + '" aria-controls="space-panel-' + space.key +
        '" data-space="' + space.key + '">' + space.tabLabel + "</button>"
    );
  }

  function renderSpacePanel(space, index) {
    var noteHtml = space.note ? '<p class="plain-note">' + space.note + "</p>" : "";
    // بدون سمة hidden الأصلية عمدًا: الإخفاء مشروط بالصنف js عبر CSS (راجع
    // ‎.js .space-panel‎)، فإن تعطّل JavaScript تبقى كل المساحات ظاهرة.
    return (
      '<div class="space-panel' + (index === 0 ? " is-active" : "") + '" role="tabpanel" id="space-panel-' + space.key +
        '" aria-labelledby="space-tab-' + space.key + '">' +
        '<h3 class="card-title">' + space.name + "</h3>" +
        renderSpaceCompare(space) +
        '<div class="grid-2">' +
          '<div class="brief-panel">' +
            '<p class="sub-block-title">قرارات المصمم</p>' +
            listCheck(space.designerDecisions) +
          "</div>" +
          '<div class="brief-panel">' +
            '<p class="sub-block-title">القيمة التصميمية</p>' +
            renderValueItems(space.designValues) +
          "</div>" +
        "</div>" +
        noteHtml +
      "</div>"
    );
  }

  function renderStep5(data) {
    var tabsHtml = data.spaces.map(renderSpaceTab).join("");
    var panelsHtml = data.spaces.map(renderSpacePanel).join("");

    return (
      '<h2 class="step-heading">' + data.heading + "</h2>" +
      '<p class="narrative-text">' + data.intro + "</p>" +
      '<div class="space-tabs" role="tablist" aria-label="اختيار المساحة">' + tabsHtml + "</div>" +
      '<div class="space-panels">' + panelsHtml + "</div>" +
      '<p class="image-caption">' + data.placeholderNote + "</p>"
    );
  }

  /* ===== عرض المرحلة 6: الأثر =====
     نقاط متتالية بلا كروت بدل الشبكة القديمة، بترتيب: قيمة/عنوان قصير → عنوان تفسيري (إن وُجد) → وصف. */
  function renderStep6(data) {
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
    document.getElementById("step6-content").innerHTML = renderStep6(CASE_DATA.step6);
  }

  /* ===== Accordion "ماذا شمل الترميم؟" (المرحلة 2) =====
     قسم واحد مفتوح كحدّ أقصى؛ فتح قسم يغلق أي قسم آخر مفتوح تلقائيًا.
     يعمل بالنقر (Desktop وMobile) وبلوحة المفاتيح (Enter/Space عبر <button> أصلًا). */
  function initAccordion() {
    var root = document.getElementById("works-accordion");
    if (!root) return;
    var items = Array.prototype.slice.call(root.querySelectorAll(".accordion-item"));

    function setOpen(item, open) {
      var trigger = item.querySelector(".accordion-trigger");
      var panel = item.querySelector(".accordion-panel");
      item.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
    }

    items.forEach(function (item) {
      var trigger = item.querySelector(".accordion-trigger");
      trigger.addEventListener("click", function () {
        var willOpen = !item.classList.contains("is-open");
        items.forEach(function (other) {
          if (other !== item) setOpen(other, false);
        });
        setOpen(item, willOpen);
      });
    });
  }

  /* ===== Tabs المساحات (المرحلة 5: الصالة/المطبخ/السطح) =====
     Tab واحد ظاهر في كل مرة، بلا تغيير في hash أو رقم المرحلة. تبديل الـTab
     يحرّك محتوى اللوحة الجديدة فقط (fade + translate بسيط) دون إعادة تشغيل
     حركة دخول المرحلة كاملة. */
  var currentSpaceKey = null;

  function switchSpaceTab(newKey) {
    if (!newKey || newKey === currentSpaceKey) return;
    var oldTab = document.getElementById("space-tab-" + currentSpaceKey);
    var newTab = document.getElementById("space-tab-" + newKey);
    var oldPanel = document.getElementById("space-panel-" + currentSpaceKey);
    var newPanel = document.getElementById("space-panel-" + newKey);
    if (!newTab || !newPanel) return;

    if (oldTab) {
      oldTab.classList.remove("is-active");
      oldTab.setAttribute("aria-selected", "false");
    }
    newTab.classList.add("is-active");
    newTab.setAttribute("aria-selected", "true");

    if (oldPanel) oldPanel.classList.remove("is-active");
    newPanel.classList.add("is-active");
    fadeUp(newPanel, { duration: 320, distance: 10 });

    currentSpaceKey = newKey;
  }

  function initSpaceTabs() {
    var root = document.querySelector(".space-tabs");
    if (!root) return;
    var tabs = Array.prototype.slice.call(root.querySelectorAll(".space-tab"));
    var activeTab = root.querySelector(".space-tab.is-active") || tabs[0];
    currentSpaceKey = activeTab ? activeTab.getAttribute("data-space") : null;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchSpaceTab(tab.getAttribute("data-space"));
      });
    });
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

  // تقسيم نص إلى كلمات (تُستخدم لعنوان المرحلة الثالثة فقط — نص قصير لا يتشوّه).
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
      el.classList.contains("impact-points") ||
      el.classList.contains("photo-cards") ||
      el.classList.contains("work-groups") ||
      el.classList.contains("accordion") ||
      el.classList.contains("brief-panels")
    );
  }

  // حركة دخول عامة لعناصر مرحلة: كل عنصر مباشر داخل الحاوية يدخل بترتيب.
  // الحاويات المعروفة بأنها تضم عناصر متعددة (خطوات مسار / نقاط الأثر / كروت
  // صور الترميم / كروت الأعمال) تُعامل خصيصًا بحيث تظهر عناصرها الداخلية
  // واحدًا تلو الآخر لا كوحدة واحدة.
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
  // على مستوى الجمل) → الصور → عنوان "أبرز مظاهر التهالك" → عناصرها (stagger
  // خفيف) → السؤال الختامي → CTA.
  function playStep1Intro() {
    var root = document.getElementById("step1-content");
    if (!root) return;

    var title = root.querySelector(".step1-title");
    var subtitle = root.querySelector(".step1-subtitle");
    var narrative = root.querySelector(".narrative-text");
    var imageRow = root.querySelector(".image-row");
    var highlightsHeading = root.querySelector(".section-subheading");
    var chipsWrap = root.querySelector(".condition-chips");
    var question = root.querySelector(".plain-statement");

    if (REDUCE_MOTION) {
      [title, subtitle].forEach(revealInstant);
      revealWrapperOnly(narrative);
      revealWrapperOnly(imageRow);
      var imgs = imageRow ? Array.prototype.slice.call(imageRow.children) : [];
      imgs.forEach(revealInstant);
      revealInstant(highlightsHeading);
      revealWrapperOnly(chipsWrap);
      var chipsInstant = chipsWrap ? Array.prototype.slice.call(chipsWrap.children) : [];
      chipsInstant.forEach(revealInstant);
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
      .then(function () { return fadeUp(highlightsHeading, { duration: 360, delay: 40, distance: 10 }); })
      .then(function () {
        revealWrapperOnly(chipsWrap);
        var chips = chipsWrap ? Array.prototype.slice.call(chipsWrap.children) : [];
        var last;
        chips.forEach(function (chip, i) {
          last = fadeUp(chip, { duration: 340, delay: i * 90, distance: 10 });
        });
        return last || Promise.resolve();
      })
      .then(function () { return fadeUp(question, { duration: 400, delay: 120, distance: 10 }); })
      .then(function () { nudgeCta(); });
  }

  // ===== المرحلة 3 (Design Brief): عنوان رئيسي أبطأ (كلمة-كلمة، نص قصير) ثم بقية البطاقات بسرعة طبيعية =====
  function playStep3Intro() {
    var root = document.getElementById("step3-content");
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

  // ===== المرحلة 5 (من المعالجة إلى الملاءمة): عنوان → وصف → Tabs → صور
  // اللوحة النشطة (الصالة افتراضيًا) → قرارات المصمم → القيمة التصميمية.
  // تبديل الـTabs لاحقًا (switchSpaceTab) له حركته الخاصة المنفصلة ولا يُعيد
  // تشغيل هذا التسلسل. */
  function playStep5Intro() {
    var root = document.getElementById("step5-content");
    if (!root) return;

    var heading = root.querySelector(".step-heading");
    var intro = root.querySelector(".narrative-text");
    var tabs = root.querySelector(".space-tabs");
    var panelsWrap = root.querySelector(".space-panels");
    var activePanel = root.querySelector(".space-panel.is-active");
    var note = root.querySelector(".image-caption");
    var grid = activePanel ? activePanel.querySelector(".compare-grid") : null;
    var pair = activePanel ? activePanel.querySelector(".grid-2") : null;
    var figures = grid ? Array.prototype.slice.call(grid.children) : [];
    var pairChildren = pair ? Array.prototype.slice.call(pair.children) : [];

    if (REDUCE_MOTION) {
      [heading, intro, tabs, note].forEach(revealInstant);
      revealWrapperOnly(panelsWrap);
      revealInstant(activePanel);
      revealWrapperOnly(grid);
      figures.forEach(revealInstant);
      revealWrapperOnly(pair);
      pairChildren.forEach(revealInstant);
      return;
    }

    fadeUp(heading, { duration: 380, delay: 0, distance: 12 });
    fadeUp(intro, { duration: 380, delay: 90, distance: 12 });
    fadeUp(tabs, { duration: 340, delay: 180, distance: 10 });

    revealWrapperOnly(panelsWrap);
    revealInstant(activePanel);
    revealWrapperOnly(grid);
    revealWrapperOnly(pair);

    var imgStart = 260;
    figures.forEach(function (fig, i) {
      fadeUp(fig, { delay: imgStart + i * 120, duration: 360, distance: 12 });
    });

    var pairStart = imgStart + figures.length * 120 + 220;
    pairChildren.forEach(function (child, i) {
      fadeUp(child, { delay: pairStart + i * 110, duration: 380, distance: 12 });
    });

    var noteDelay = pairStart + pairChildren.length * 110 + 140;
    fadeUp(note, { delay: noteDelay, duration: 320, distance: 8 });

    wait(noteDelay + 200).then(function () { nudgeCta(); });
  }

  // ===== المراحل 2، 4 و6: نظام الحركة العام فقط (سرعة عادية، بلا سرد بطيء) =====
  function playGenericIntro(step) {
    var root = document.getElementById("step" + step + "-content");
    staggerChildren(root, 0, 0);
    nudgeCta();
  }

  function runStepEntrance(step) {
    if (step === 1) return playStep1Intro();
    if (step === 3) return playStep3Intro();
    if (step === 5) return playStep5Intro();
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
    var match = /^#step-([1-6])$/.exec(window.location.hash);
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
    initAccordion();
    initSpaceTabs();
    cacheDom();
    initNav();
    goToStep(stepFromHash());
  });
})();
