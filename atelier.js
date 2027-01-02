/* ==========================================================================
   CHAZI Studio — V3.2 Full-Bleed Atelier & Kelly Wearstler Case Monograph (F2 ★)
   Integration contract:
   - Mounts into #atelierOverlayRoot and #caseModalRoot (auto-created if absent)
   - Exports window.ChaziV3Atelier = { open, close, openCase, closeCase }
   - Alias window.ChaziAtelier = window.ChaziV3Atelier
   - Delegates clicks on [data-open-atelier] and [data-open-case]
   - Supports #brief URL hash and hashchange
   - Calls window.ChaziV3Motion?.playCurtainTransition() on open
   - Strictly exports sourceVariant: "F2" (schema chazi.brief.v1)
   - Writes window.__lastExportedBrief BEFORE downloading Blob
   - Zero private client 3D-tour URLs and zero file:/// paths
   ========================================================================== */
(function (global) {
  'use strict';

  var CORE = function () {
    return global.ChaziCore || null;
  };

  var RENDERS_BASE = 'assets/renders/';

  /* Exact 100×100 CH monogram (1 path + 8 rect, zero distortion) */
  var MONOGRAM_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="at-monogram" aria-hidden="true">' +
    '<path fill="currentColor" fill-rule="evenodd" d="M4,4 H96 V96 H4 Z M8,8 V92 H92 V8 Z"/>' +
    '<rect x="21" y="21" width="4" height="58" fill="currentColor"/>' +
    '<rect x="21" y="21" width="33" height="4" fill="currentColor"/>' +
    '<rect x="50" y="21" width="4" height="11" fill="currentColor"/>' +
    '<rect x="21" y="75" width="33" height="4" fill="currentColor"/>' +
    '<rect x="50" y="68" width="4" height="11" fill="currentColor"/>' +
    '<rect x="50" y="39" width="4" height="22" fill="currentColor"/>' +
    '<rect x="50" y="48" width="29" height="4" fill="currentColor"/>' +
    '<rect x="75" y="21" width="4" height="58" fill="currentColor"/>' +
    '</svg>';

  var CASE_ORDER = ['case-betal', 'case-buona', 'case-gaunova', 'case-afaunov'];

  /* Detailed F2 Editorial Case Monograph Library (real renders_01..15, zero private VR links) */
  var CASE_DATA = {
    'case-betal': {
      id: 'case-betal',
      code: 'OBJ · 01',
      year: '2026',
      title: 'Дом Бетал и Наташа',
      location: 'г. Нальчик, КБР',
      areaM2: 340,
      propertyType: 'house',
      propertyTypeLabel: 'Частный дом',
      budgetTier: 'premium',
      budgetTierLabel: 'Премиум',
      duration: '14 месяцев',
      essayHeading: 'Тишина камня и <em>тёплый вечерний свет</em>',
      essay: [
        'Приватная семейная резиденция с двусветной гостиной, натуральным сланцем, ореховым шпоном и выверенной архитектурной подсветкой. Пространство задумано как спокойное убежище с чётким разделением парадного и личного контуров.',
        'Все корпусные изделия, кухня, шпонированные панели и мягкая группа проектировались под прямое производство с фабриками Китая — с предварительной проверкой выкрасов, узлов примыкания и чертежей до отправки в работу.'
      ],
      quote: '«Роскошь этого дома не в декоре, а в точности пропорций, тактильности камня и мягком свете 2700K после заката.»',
      quoteAuthor: 'Архитектурная концепция · CHAZI',
      diptychNote: 'Вертикальный ракурс раскрывает ритм шпонированных поверхностей и скрытой линейной подсветки, которая формирует мягкую глубину даже при выключенном верхнем свете.',
      palette: [
        { hex: '#0D1013', name: 'Глубокий графит' },
        { hex: '#2E3B46', name: 'Архитектурный сланец' },
        { hex: '#B68B60', name: 'Тёплый орех' },
        { hex: '#EAE6DF', name: 'Известняк и штукатурка' }
      ],
      renders: [
        { file: 'render_02.jpg', caption: 'Гостиная · вечерний сценарий света 2700K' },
        { file: 'render_06.jpg', caption: 'Столовая зона · натуральный орех и камень' },
        { file: 'render_07.jpg', caption: 'Приватное пространство · геометрия объёмов' },
        { file: 'render_13.jpg', caption: 'Деталировка материалов и фактур' },
        { file: 'render_15.jpg', caption: 'Панорамный разворот · баланс света и тени' }
      ],
      chinaNote:
        'Прямой заказ корпусной и мягкой мебели, света и части сантехники через партнёров студии в Китае (Фошань) снижает бюджет комплектации на 25–35% без компромисса по уровню камня и столярки.'
    },
    'case-buona': {
      id: 'case-buona',
      code: 'OBJ · 02',
      year: '2026',
      title: 'ЖК Buona Fortuna',
      location: 'г. Нальчик, КБР',
      areaM2: 215,
      propertyType: 'apartment_new',
      propertyTypeLabel: 'Квартира в новостройке',
      budgetTier: 'business',
      budgetTierLabel: 'Бизнес',
      duration: '9 месяцев',
      essayHeading: 'Свободный объём и <em>ясная геометрия</em>',
      essay: [
        'Спокойная архитектурная квартира со свободной планировкой: единая кухня-гостиная, скрытые двери в потолок, мастер-блок с гардеробной и тёплый сценарий света для жизни семьи.',
        'Проект полностью укомплектован по Альбому мебели А4 и рабочим чертежам — строители и фабрики получили точные спецификации по каждой детали без «угадайте по картинке» на объекте.'
      ],
      quote: '«Когда каждая линия выверена в миллиметрах, пространство дышит свободно и не требует лишних акцентов.»',
      quoteAuthor: 'Куратор проекта · CHAZI',
      diptychNote: 'Матовая фактура камня и спокойный ореховый шпон связывают кухню-гостиную и приватный блок в единый непрерывный сценарий.',
      palette: [
        { hex: '#EAE6DF', name: 'Светлый бетон' },
        { hex: '#B68B60', name: 'Орех натуральный' },
        { hex: '#4A5156', name: 'Дымчатый сланец' },
        { hex: '#161C22', name: 'Графит антрацит' }
      ],
      renders: [
        { file: 'render_01.jpg', caption: 'Основное пространство кухни-гостиной' },
        { file: 'render_09.jpg', caption: 'Мастер-зона · спокойная тёплая палитра' },
        { file: 'render_05.jpg', caption: 'Гостиная · тактильные нейтральные фактуры' },
        { file: 'render_13.jpg', caption: 'Деталировка столярки и камня' },
        { file: 'render_15.jpg', caption: 'Вечерний сценарий освещения 2700K' }
      ],
      chinaNote:
        'За счёт прямых поставок света, мягкой мебели и обеденной группы экономия по объекту перекрывает стоимость дизайн-проекта более чем в 2,5 раза.'
    },
    'case-gaunova': {
      id: 'case-gaunova',
      code: 'OBJ · 03',
      year: '2025',
      title: 'Резиденция Гаунова Ф.',
      location: 'г. Нальчик, КБР',
      areaM2: 185,
      propertyType: 'apartment_new',
      propertyTypeLabel: 'Квартира в новостройке',
      budgetTier: 'business',
      budgetTierLabel: 'Бизнес',
      duration: '8 месяцев',
      essayHeading: 'Тактильный минимализм и <em>чистые примыкания</em>',
      essay: [
        'Сдержанный современный интерьер с акцентом на тактильность поверхностей: матовая штукатурка, тонированный дуб, скрытая линейная подсветка и продуманные системы хранения до потолка.',
        'Каждый узел примыкания выдан в рабочих чертежах, а все декоративные светильники и встроенная мебель прошли предварительную сверку образцов до запуска в производство.'
      ],
      quote: '«Тихая архитектура держится на нюансах: тень в теневом шве, температура света и матовость натурального дерева.»',
      quoteAuthor: 'Архитектурная концепция · CHAZI',
      diptychNote: 'Камерная палитра известняка и тёплого дуба создаёт мягкий обволакивающий свет в приватной части квартиры.',
      palette: [
        { hex: '#D8D1C7', name: 'Песчаник матовый' },
        { hex: '#9F7A54', name: 'Тонированный дуб' },
        { hex: '#2E3B46', name: 'Серый сланец' },
        { hex: '#0D1013', name: 'Угольный акцент' }
      ],
      renders: [
        { file: 'render_03.jpg', caption: 'Общественная зона · баланс света и пропорций' },
        { file: 'render_08.jpg', caption: 'Камерная спальня · природные текстуры' },
        { file: 'render_11.jpg', caption: 'Вспомогательные зоны и встроенное хранение' },
        { file: 'render_04.jpg', caption: 'Материалы и линии примыканий' },
        { file: 'render_10.jpg', caption: 'Приватный контур · тихая палитра камня' }
      ],
      chinaNote:
        'Позиции декоративного света и встроенной мебели прошли предварительную проверку чертежей и выкрасов до отправки с фабрик, что обеспечило точность попадания в 3D-визуализацию.'
    },
    'case-afaunov': {
      id: 'case-afaunov',
      code: 'OBJ · 04',
      year: '2026',
      title: 'Мачраил Афаунов',
      location: 'г. Нальчик, КБР',
      areaM2: 240,
      propertyType: 'house',
      propertyTypeLabel: 'Частный дом',
      budgetTier: 'premium',
      budgetTierLabel: 'Премиум',
      duration: '11 месяцев',
      essayHeading: 'Галерея фактур: <em>сланец и орех</em>',
      essay: [
        'Выразительная частная резиденция, где глубокий графит и сланец сочетаются с тёплым орехом и мягким рассеянным светом. Пространство выстроено как тихая галерея для семьи и приёма гостей.',
        'Чёткое зонирование приватного и парадного контуров позволяет дому оставаться камерным в будни и масштабно раскрываться во время семейных встреч.'
      ],
      quote: '«Контраст холодного сланца и живого дерева формирует характер дома без единого случайного предмета.»',
      quoteAuthor: 'Архитектурная концепция · CHAZI',
      diptychNote: 'Нестандартная столярка и авторские светильники выполнены по индивидуальным чертежам студии с полным сопровождением поставки.',
      palette: [
        { hex: '#141A20', name: 'Глубокий сланец' },
        { hex: '#2E3B46', name: 'Дымчатая сталь' },
        { hex: '#C19A6B', name: 'Орех и латунь' },
        { hex: '#F0ECE6', name: 'Тёплый известняк' }
      ],
      renders: [
        { file: 'render_12.jpg', caption: 'Парадная зона · контраст сланца и ореха' },
        { file: 'render_14.jpg', caption: 'Детальный ракурс · архитектурный свет' },
        { file: 'render_10.jpg', caption: 'Приватный блок · тихая палитра камня' },
        { file: 'render_07.jpg', caption: 'Геометрия объёмов и тёплый шпон' },
        { file: 'render_06.jpg', caption: 'Обеденная композиция и натуральный орех' }
      ],
      chinaNote:
        'Прямое взаимодействие с производственными партнёрами в Китае позволило реализовать нестандартную столярку и авторские светильники в рамках планового бюджета класса Премиум.'
    }
  };

  /* Mutable atelier state */
  var calcState = {
    areaM2: 215,
    budgetTier: 'business',
    propertyType: 'apartment_new',
    engineeringLevel: 'standard',
    reserveRate: 0.10,
    chinaProcurement: true,
    anMonthlyRub: 65000
  };

  var briefState = {
    client: {
      fullName: '',
      phone: '',
      telegram: '',
      email: ''
    },
    object: {
      propertyType: 'apartment_new',
      needArchOrLandscape: false,
      cityOrComplex: '',
      areaM2: 215,
      currentStage: 'shell',
      desiredStart: ''
    },
    familyAndLifestyle: {
      familyMembers: '',
      childrenAges: '',
      pets: '',
      hobbies: '',
      guestsFrequency: '',
      workFromHome: ''
    },
    functionalZones: {
      bedroomsCount: 2,
      wardrobes: '',
      homeOffice: '',
      laundryRoom: '',
      kitchenLiving: '',
      bathroomsCount: 2,
      balconyOrTerrace: '',
      storageNotes: ''
    },
    styleAndAtmosphere: {
      styles: ['minimalism', 'contemporary'],
      paletteTone: 'warm_neutral',
      favoriteMaterials: '',
      dislikedMaterialsOrColors: ''
    },
    servicesAndBudget: {
      budgetTier: 'business',
      engineeringLevel: 'standard',
      reserveRate: 0.10,
      chinaProcurement: true,
      requestedServices: ['dp', 'an', 'kmp', 'china'],
      anMonthlyRub: 65000,
      additionalNotes: ''
    }
  };

  var activeTab = 'calculator';
  var isOverlayOpen = false;
  var isCaseOpen = false;
  var currentCaseId = null;
  var currentRenderIdx = 0;
  var isLightboxOpen = false;
  var mounted = false;

  var overlayRoot = null;
  var caseRoot = null;
  var overlayEl = null;
  var caseEl = null;
  var lightboxEl = null;

  /* Helpers */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtRub(n) {
    var c = CORE();
    if (c && typeof c.formatRub === 'function') return c.formatRub(n);
    var r = Math.round(Number(n) || 0);
    return r.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function fmtNum(n) {
    var c = CORE();
    if (c && typeof c.formatNumber === 'function') return c.formatNumber(n);
    var r = Math.round(Number(n) || 0);
    return r.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function calcEstimateSafe(params) {
    var c = CORE();
    if (c && typeof c.calculateEstimate === 'function') {
      return c.calculateEstimate(params);
    }
    var area = Math.max(1, Number(params.areaM2) || 215);
    var baseMap = { comfort_plus: 110000, business: 192000, premium: 330000 };
    var chinaMap = { comfort_plus: 9000, business: 18000, premium: 32000 };
    var tier = baseMap[params.budgetTier] ? params.budgetTier : 'business';
    var typeMult = params.propertyType === 'apartment_new' ? 1.0 : 1.2;
    var engMult = params.engineeringLevel === 'advanced' ? 1.15 : 1.0;
    var reserveRate = Number(params.reserveRate) === 0.15 ? 0.15 : 0.10;
    var basePerM2 = baseMap[tier];
    var sub = area * basePerM2 * typeMult * engMult;
    var total = Math.round(sub * (1 + reserveRate));
    var chinaSaved = Math.round(area * chinaMap[tier] * typeMult);
    var dpTotal = Math.round(area * 7000);
    return {
      rawAreaM2: area,
      effectiveAreaM2: area,
      isUnder100: area > 0 && area < 100,
      propertyType: params.propertyType,
      budgetTier: tier,
      budgetTierLabel: tier === 'premium' ? 'Премиум' : tier === 'comfort_plus' ? 'Комфорт+' : 'Бизнес',
      renovationBasePerM2: basePerM2,
      typeMultiplier: typeMult,
      engineeringMultiplier: engMult,
      reserveRate: reserveRate,
      subtotalBeforeReserveRub: Math.round(sub),
      reserveRub: Math.round(sub * reserveRate),
      estimatedRenovationTotalRub: total,
      chinaSavingsRub: chinaSaved,
      chinaProcurement: params.chinaProcurement !== false,
      renovationWithChinaRub: params.chinaProcurement !== false ? Math.max(0, total - chinaSaved) : total,
      dpRatePerM2: 7000,
      dpTotalRub: dpTotal,
      dpStages: {
        tranche1_40: Math.round(dpTotal * 0.4),
        tranche2_30: Math.round(dpTotal * 0.3),
        tranche3_30: dpTotal - Math.round(dpTotal * 0.4) - Math.round(dpTotal * 0.3)
      },
      kmpTotalRub: Math.round(area * 2000),
      anMonthlyRub: 65000,
      dpPaybackRatio: dpTotal > 0 ? chinaSaved / dpTotal : 0,
      breakdown: [],
      disclaimer:
        'Расчёт является предварительным ориентиром для планирования бюджета (±15–20%). Точная смета строительных работ формируется прорабом по готовым рабочим чертежам.'
    };
  }

  function triggerCurtain(onMidpoint) {
    try {
      if (
        global.ChaziV3Motion &&
        typeof global.ChaziV3Motion.playCurtainTransition === 'function'
      ) {
        global.ChaziV3Motion.playCurtainTransition(onMidpoint);
        return;
      }
    } catch (_) {}
    if (typeof onMidpoint === 'function') onMidpoint();
  }

  function notifyToast(msg) {
    try {
      if (global.ChaziV3Motion && typeof global.ChaziV3Motion.showToast === 'function') {
        global.ChaziV3Motion.showToast(msg);
      }
    } catch (_) {}
  }

  function copyJsonText(text) {
    if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
      return global.navigator.clipboard.writeText(text).then(function () { return true; }, function () {
        return fallbackCopyJson(text);
      });
    }
    return Promise.resolve(fallbackCopyJson(text));
  }

  function fallbackCopyJson(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function syncBodyLock() {
    var locked = isOverlayOpen || isCaseOpen;
    document.documentElement.classList.toggle('chazi-v3-atelier-lock', locked);
    document.body.classList.toggle('chazi-v3-atelier-lock', locked);
    try {
      if (global.ChaziV3Motion) {
        if (locked && typeof global.ChaziV3Motion.stopScroll === 'function') {
          global.ChaziV3Motion.stopScroll();
        } else if (!locked && typeof global.ChaziV3Motion.startScroll === 'function') {
          global.ChaziV3Motion.startScroll();
        }
      }
    } catch (_) {}
  }

  function ensureRoots() {
    overlayRoot = document.getElementById('atelierOverlayRoot');
    if (!overlayRoot) {
      overlayRoot = document.createElement('div');
      overlayRoot.id = 'atelierOverlayRoot';
      document.body.appendChild(overlayRoot);
    }
    caseRoot = document.getElementById('caseModalRoot');
    if (!caseRoot) {
      caseRoot = document.createElement('div');
      caseRoot.id = 'caseModalRoot';
      document.body.appendChild(caseRoot);
    }
  }

  function getStyleOptions() {
    var c = CORE();
    return c && Array.isArray(c.STYLE_OPTIONS)
      ? c.STYLE_OPTIONS
      : [
          { id: 'minimalism', label: 'Архитектурный минимализм' },
          { id: 'contemporary', label: 'Современная классика / Contemporary' },
          { id: 'japandi', label: 'Джапанди и природные фактуры' },
          { id: 'neoclassic', label: 'Сдержанная неоклассика' },
          { id: 'quiet_luxury', label: 'Тихая роскошь (Quiet Luxury)' },
          { id: 'industrial', label: 'Мягкий лофт / Бетон и сланец' }
        ];
  }

  function getServiceOptions() {
    var c = CORE();
    return c && Array.isArray(c.SERVICE_OPTIONS)
      ? c.SERVICE_OPTIONS
      : [
          { id: 'dp', label: 'Дизайн-проект (7 000 ₽/м²)' },
          { id: 'an', label: 'Авторский надзор (55 000–75 000 ₽/мес)' },
          { id: 'kmp', label: 'Комплектация (2 000 ₽/м²)' },
          { id: 'china', label: 'Прямой заказ мебели и света в Китае' },
          { id: 'arch', label: 'Архитектура / ландшафт дома (по запросу)' }
        ];
  }

  /* ========================================================================
     HTML TEMPLATES (FULL-BLEED 100vw × 100vh)
     ======================================================================== */

  function buildOverlayHTML() {
    var stylesHtml = getStyleOptions()
      .map(function (opt) {
        return (
          '<label class="at-chip" data-style-chip="' + escapeHtml(opt.id) + '">' +
          '<input type="checkbox" name="briefStyles" value="' + escapeHtml(opt.id) + '">' +
          '<span>' + escapeHtml(opt.label) + '</span>' +
          '</label>'
        );
      })
      .join('');

    var servicesHtml = getServiceOptions()
      .map(function (opt) {
        return (
          '<label class="at-chip" data-service-chip="' + escapeHtml(opt.id) + '">' +
          '<input type="checkbox" name="briefServices" value="' + escapeHtml(opt.id) + '">' +
          '<span>' + escapeHtml(opt.label) + '</span>' +
          '</label>'
        );
      })
      .join('');

    return (
      '<div class="at-overlay" role="dialog" aria-modal="true" aria-label="Ателье Chazi — Калькулятор и Бриф" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '  <header class="at-header" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '    <a href="#top" class="at-brand" data-at-close-overlay>' +
             MONOGRAM_SVG +
      '      <span class="at-brand-text">' +
      '        <span class="at-brand-name">CHAZI</span>' +
      '        <span class="at-brand-sub">Приватное ателье · Нальчик</span>' +
      '      </span>' +
      '    </a>' +
      '    <nav class="at-tabs" role="tablist" aria-label="Разделы ателье">' +
      '      <button type="button" role="tab" class="at-tab-btn is-active" data-at-tab="calculator" aria-selected="true">' +
      '        <span class="at-tab-num">01</span><span>Калькулятор<span class="at-tab-label-long"> бюджета</span></span>' +
      '      </button>' +
      '      <button type="button" role="tab" class="at-tab-btn" data-at-tab="brief" aria-selected="false">' +
      '        <span class="at-tab-num">02</span><span>Бриф<span class="at-tab-label-long">-анкета</span></span>' +
      '      </button>' +
      '    </nav>' +
      '    <button type="button" class="at-close-btn" data-at-close-overlay aria-label="Закрыть">✕</button>' +
      '  </header>' +

      '  <div class="at-body" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +

      /* TAB 1: CALCULATOR — 50vw / 50vw FULL-HEIGHT ARCHITECTURAL SPLIT */
      '    <section class="at-panel is-active" data-at-panel="calculator" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '      <div class="at-calc-split" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +

      /* LEFT 50vw */
      '        <div class="at-calc-left" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '          <div class="at-eyebrow">Предварительный расчёт · 2027</div>' +
      '          <h2 class="at-title">Калькулятор <em>реализации</em></h2>' +
      '          <p class="at-subtitle">Честный ориентир бюджета ремонта и комплектации до начала работ: от строительно-монтажных этапов до мебели, света и экономии через прямые фабрики Китая.</p>' +

      '          <div class="at-controls">' +

      /* Area with custom transparent architectural steppers (− / +) */
      '            <div class="at-field-group">' +
      '              <div class="at-label-row">' +
      '                <label class="at-label" for="atCalcAreaInput">Площадь объекта</label>' +
      '                <span class="at-label-hint">Базовый фокус от 100 м²</span>' +
      '              </div>' +
      '              <div class="at-area-display">' +
      '                <div class="at-area-value-wrap">' +
      '                  <input type="number" id="atCalcAreaInput" class="at-area-input" min="20" max="1500" step="1" value="215" inputmode="numeric">' +
      '                  <span class="at-area-unit">м²</span>' +
      '                </div>' +
      '                <div class="at-area-stepper" role="group" aria-label="Шаг изменения площади">' +
      '                  <button type="button" id="atAreaDec" class="at-stepper-btn" aria-label="Уменьшить площадь на 5 м²">−</button>' +
      '                  <button type="button" id="atAreaInc" class="at-stepper-btn" aria-label="Увеличить площадь на 5 м²">+</button>' +
      '                </div>' +
      '              </div>' +
      '              <input type="range" id="atCalcAreaRange" class="at-range" min="40" max="600" step="5" value="215" aria-label="Ползунок площади">' +
      '              <div class="at-range-ticks"><span>40 м²</span><span>100 м²</span><span>215 м²</span><span>400 м²</span><span>600 м²</span></div>' +
      '              <div class="at-under100-notice" id="atCalcUnder100">' +
      '                Мы специализируемся на полных циклах <strong>от 100 м²</strong>. Для объектов меньшей площади доступна <strong>разовая архитектурная консультация / аудит планировки (15 000–25 000 ₽)</strong> — сумма полностью засчитывается в договор при переходе на проект в течение 14 дней.' +
      '              </div>' +
      '            </div>' +

      /* Tier */
      '            <div class="at-field-group">' +
      '              <div class="at-label-row">' +
      '                <span class="at-label">Класс реализации</span>' +
      '                <span class="at-label-hint" id="atCalcTierRateHint">192 000 ₽/м²</span>' +
      '              </div>' +
      '              <div class="at-tier-grid">' +
      '                <button type="button" class="at-tier-btn" data-calc-tier="comfort_plus">' +
      '                  <span class="at-tier-name">Комфорт+</span>' +
      '                  <span class="at-tier-rate">110 000 ₽/м²</span>' +
      '                </button>' +
      '                <button type="button" class="at-tier-btn is-active" data-calc-tier="business">' +
      '                  <span class="at-tier-name">Бизнес</span>' +
      '                  <span class="at-tier-rate">192 000 ₽/м²</span>' +
      '                </button>' +
      '                <button type="button" class="at-tier-btn" data-calc-tier="premium">' +
      '                  <span class="at-tier-name">Премиум</span>' +
      '                  <span class="at-tier-rate">330 000 ₽/м²</span>' +
      '                </button>' +
      '              </div>' +
      '              <p class="at-tier-desc" id="atCalcTierDesc"></p>' +
      '            </div>' +

      /* Property Type */
      '            <div class="at-field-group">' +
      '              <div class="at-label-row">' +
      '                <span class="at-label">Тип объекта</span>' +
      '                <span class="at-label-hint">Коэффициент объёма</span>' +
      '              </div>' +
      '              <div class="at-seg-row">' +
      '                <button type="button" class="at-seg-btn is-active" data-calc-prop="apartment_new">' +
      '                  <span>Квартира в новостройке</span>' +
      '                  <span class="at-seg-meta">× 1.0</span>' +
      '                </button>' +
      '                <button type="button" class="at-seg-btn" data-calc-prop="house">' +
      '                  <span>Частный дом</span>' +
      '                  <span class="at-seg-meta">× 1.20</span>' +
      '                </button>' +
      '              </div>' +
      '            </div>' +

      /* Engineering & Reserve */
      '            <div class="at-field-group">' +
      '              <div class="at-label-row">' +
      '                <span class="at-label">Инженерия и резерв</span>' +
      '              </div>' +
      '              <div class="at-seg-row">' +
      '                <button type="button" class="at-seg-btn is-active" data-calc-eng="standard">' +
      '                  <span>Стандарт</span>' +
      '                  <span class="at-seg-meta">× 1.0</span>' +
      '                </button>' +
      '                <button type="button" class="at-seg-btn" data-calc-eng="advanced">' +
      '                  <span>Сложная инженерия</span>' +
      '                  <span class="at-seg-meta">× 1.15 · вентиляция / умный дом</span>' +
      '                </button>' +
      '              </div>' +
      '              <div class="at-seg-row">' +
      '                <button type="button" class="at-seg-btn is-active" data-calc-reserve="0.10">' +
      '                  <span>Резерв 10%</span>' +
      '                  <span class="at-seg-meta">Базовый буфер</span>' +
      '                </button>' +
      '                <button type="button" class="at-seg-btn" data-calc-reserve="0.15">' +
      '                  <span>Резерв 15%</span>' +
      '                  <span class="at-seg-meta">Рекомендуется для дома</span>' +
      '                </button>' +
      '              </div>' +
      '            </div>' +

      /* China Toggle */
      '            <label class="at-toggle-card" for="atCalcChinaToggle">' +
      '              <span class="at-toggle-info">' +
      '                <span class="at-toggle-title">Прямой заказ мебели и света в Китае (−25–35%)</span>' +
      '                <span class="at-toggle-desc">Свои партнёры и проверка качества на фабриках в Фошане. Прозрачное разделение транзитной стоимости и комиссии студии.</span>' +
      '              </span>' +
      '              <span class="at-switch">' +
      '                <input type="checkbox" id="atCalcChinaToggle" checked>' +
      '                <span class="at-switch-track"></span>' +
      '              </span>' +
      '            </label>' +

      '          </div>' +
      '        </div>' +

      /* RIGHT 50vw */
      '        <div class="at-calc-right" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '          <div class="at-hero-figure-block">' +
      '            <span class="at-hero-kicker" id="atHeroKicker">Ориентировочный бюджет реализации</span>' +
      '            <div class="at-hero-total" id="atHeroTotal">0 ₽</div>' +
      '            <div class="at-hero-meta" id="atHeroMeta"></div>' +
      '          </div>' +

      '          <div>' +
      '            <div class="at-breakdown-title">Структура бюджета · 7 статей (без резерва)</div>' +
      '            <div id="atBreakdownList"></div>' +
      '          </div>' +

      '          <div class="at-services-block">' +
      '            <div class="at-breakdown-title">Услуги студии CHAZI</div>' +
      '            <div class="at-service-line">' +
      '              <span class="at-service-name"><strong>Дизайн-проект (ДП)</strong> · 7 000 ₽/м²</span>' +
      '              <span class="at-service-val" id="atDpTotal">0 ₽</span>' +
      '            </div>' +
      '            <div class="at-tranches">' +
      '              <div class="at-tranche-pill"><span>40% · ПР</span><strong id="atDpT1">0 ₽</strong></div>' +
      '              <div class="at-tranche-pill"><span>30% · 3D и 360°</span><strong id="atDpT2">0 ₽</strong></div>' +
      '              <div class="at-tranche-pill"><span>30% · Чертежи + А4</span><strong id="atDpT3">0 ₽</strong></div>' +
      '            </div>' +
      '            <div class="at-service-line">' +
      '              <span class="at-service-name"><strong>Комплектация (КМП)</strong> · 2 000 ₽/м²</span>' +
      '              <span class="at-service-val" id="atKmpTotal">0 ₽</span>' +
      '            </div>' +
      '            <div class="at-service-line">' +
      '              <span class="at-service-name"><strong>Авторский надзор (АН)</strong> · 4 выезда/мес</span>' +
      '              <span class="at-service-val">55 000–75 000 ₽/мес</span>' +
      '            </div>' +
      '          </div>' +

      '          <div class="at-china-callout" id="atChinaCallout">' +
      '            <div class="at-china-callout-top">' +
      '              <span class="at-china-callout-label">Экономия через Китай</span>' +
      '              <span class="at-china-callout-val" id="atChinaSavedVal">0 ₽</span>' +
      '            </div>' +
      '            <p class="at-china-callout-note" id="atChinaPaybackNote"></p>' +
      '          </div>' +

      '          <button type="button" class="at-btn-primary" id="atTransferToBriefBtn">Перенести расчёт в бриф →</button>' +
      '          <p class="at-disclaimer" id="atCalcDisclaimer"></p>' +
      '        </div>' +

      '      </div>' +
      '    </section>' +

      /* TAB 2: BRIEF — FULL-SCREEN 2-COLUMN LAYOUT */
      '    <section class="at-panel" data-at-panel="brief" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '      <div class="at-brief-split" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +

      /* LEFT: 5-BLOCK NAV + LIVE SUMMARY */
      '        <aside class="at-brief-nav-pane" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '          <div>' +
      '            <div class="at-eyebrow">schema · chazi.brief.v1 · F2</div>' +
      '            <h3 class="at-title" style="font-size:clamp(28px,2.4vw,38px); margin-bottom:18px;">Бриф <em>проекта</em></h3>' +
      '            <nav class="at-brief-steps" aria-label="Блоки брифа">' +
      '              <button type="button" class="at-step-link is-active" data-brief-jump="bfSec01"><span class="at-step-num">01</span><span>Контакт и объект</span></button>' +
      '              <button type="button" class="at-step-link" data-brief-jump="bfSec02"><span class="at-step-num">02</span><span>Семья и образ жизни</span></button>' +
      '              <button type="button" class="at-step-link" data-brief-jump="bfSec03"><span class="at-step-num">03</span><span>Функциональные зоны</span></button>' +
      '              <button type="button" class="at-step-link" data-brief-jump="bfSec04"><span class="at-step-num">04</span><span>Стиль и атмосфера</span></button>' +
      '              <button type="button" class="at-step-link" data-brief-jump="bfSec05"><span class="at-step-num">05</span><span>Услуги и бюджет</span></button>' +
      '            </nav>' +
      '          </div>' +

      '          <div class="at-live-summary">' +
      '            <div class="at-breakdown-title" style="margin-bottom:4px;">Живая сводка</div>' +
      '            <div class="at-sum-row"><span>Площадь</span><strong id="atBriefSnapArea">215 м²</strong></div>' +
      '            <div class="at-sum-row"><span>Класс</span><strong id="atBriefSnapTier">Бизнес</strong></div>' +
      '            <div class="at-sum-row"><span>ДП · 7 000 ₽/м²</span><strong id="atBriefSnapDp">0 ₽</strong></div>' +
      '            <div class="at-sum-row"><span>Оценка ремонта</span><strong id="atBriefSnapTotal">0 ₽</strong></div>' +
      '            <div class="at-sum-row at-sum-row--walnut"><span>Экономия Китай</span><strong id="atBriefSnapChina">0 ₽</strong></div>' +
      '            <div class="at-nav-actions" style="margin-top:14px;">' +
      '              <button type="button" class="at-btn-ghost" id="atFillDemoBtn">Заполнить демо-примером</button>' +
      '              <button type="button" class="at-btn-primary" id="atSidebarExportBtn">Скачать бриф .json</button>' +
      '            </div>' +
      '          </div>' +
      '        </aside>' +

      /* RIGHT: 5 BLOCKS FORM */
      '        <div class="at-brief-form-pane" id="atBriefScrollPane" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '          <div class="at-brief-head">' +
      '            <div>' +
      '              <div class="at-eyebrow">Техническое задание · chazi.brief.v1</div>' +
      '              <h2 class="at-title">Бриф-анкета <em>заказчика</em></h2>' +
      '              <p class="at-subtitle">Заполните 5 блоков и скачайте готовый JSON-файл для импорта в систему управления Chazi Studio (sourceVariant: F2).</p>' +
      '            </div>' +
      '          </div>' +

      '          <div class="at-transfer-banner" id="atTransferBanner"></div>' +

      '          <form class="at-brief-form" id="atBriefForm" novalidate>' +

      /* Block 1 */
      '            <div class="at-brief-section" id="bfSec01">' +
      '              <div class="at-brief-sec-head">' +
      '                <span class="at-brief-sec-num">01</span>' +
      '                <h3 class="at-brief-sec-title">Контакт и объект</h3>' +
      '              </div>' +
      '              <div class="at-form-grid">' +
      '                <div class="at-field">' +
      '                  <label for="bfFullName">ФИО *</label>' +
      '                  <input type="text" id="bfFullName" class="at-input" placeholder="Например, Каншоев Тимур Муратович" required>' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfPhone">Телефон *</label>' +
      '                  <input type="tel" id="bfPhone" class="at-input" placeholder="+7 (928) 000-00-00" required>' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfTelegram">Telegram</label>' +
      '                  <input type="text" id="bfTelegram" class="at-input" placeholder="@username">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfEmail">Email</label>' +
      '                  <input type="email" id="bfEmail" class="at-input" placeholder="name@example.ru">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfPropertyType">Тип объекта</label>' +
      '                  <select id="bfPropertyType" class="at-select">' +
      '                    <option value="apartment_new">Квартира в новостройке</option>' +
      '                    <option value="house">Частный дом</option>' +
      '                    <option value="arch_landscape">Дом + архитектура / ландшафт</option>' +
      '                  </select>' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfAreaM2">Площадь, м²</label>' +
      '                  <input type="number" id="bfAreaM2" class="at-input" min="1" max="5000" step="1" value="215">' +
      '                </div>' +
      '                <div class="at-field span-2">' +
      '                  <div class="at-under100-notice" id="atBriefUnder100">' +
      '                    Объект меньше <strong>100 м²</strong>. Мы можем провести разовую <strong>консультацию / аудит планировки (15 000–25 000 ₽)</strong> с полным зачётом суммы в договор в течение 14 дней либо обсудить индивидуальный формат.' +
      '                  </div>' +
      '                </div>' +
      '                <div class="at-field span-2">' +
      '                  <label for="bfCityComplex">Город / ЖК / адрес</label>' +
      '                  <input type="text" id="bfCityComplex" class="at-input" placeholder="г. Нальчик, ЖК «Эльбрус Парк», свободная планировка">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfCurrentStage">Текущая стадия</label>' +
      '                  <select id="bfCurrentStage" class="at-select">' +
      '                    <option value="shell">Черновая / бетонная коробка</option>' +
      '                    <option value="construction">Идёт строительство / возведение стен</option>' +
      '                    <option value="planning_purchase">Планируем покупку / скоро выдача ключей</option>' +
      '                  </select>' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfDesiredStart">Желаемый старт</label>' +
      '                  <input type="text" id="bfDesiredStart" class="at-input" placeholder="Например, Январь 2027">' +
      '                </div>' +
      '              </div>' +
      '            </div>' +

      /* Block 2 */
      '            <div class="at-brief-section" id="bfSec02">' +
      '              <div class="at-brief-sec-head">' +
      '                <span class="at-brief-sec-num">02</span>' +
      '                <h3 class="at-brief-sec-title">Семья и образ жизни</h3>' +
      '              </div>' +
      '              <div class="at-form-grid">' +
      '                <div class="at-field">' +
      '                  <label for="bfFamilyMembers">Состав семьи</label>' +
      '                  <input type="text" id="bfFamilyMembers" class="at-input" placeholder="Супруги и двое детей (4 человека)">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfChildrenAges">Возраст детей</label>' +
      '                  <input type="text" id="bfChildrenAges" class="at-input" placeholder="Мальчик 9 лет, девочка 5 лет">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfPets">Домашние животные</label>' +
      '                  <input type="text" id="bfPets" class="at-input" placeholder="Без животных / порода и привычки">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfGuests">Как часто бывают гости</label>' +
      '                  <input type="text" id="bfGuests" class="at-input" placeholder="Раз в 2 недели расширенной семьёй">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfHobbies">Хобби и домашние ритуалы</label>' +
      '                  <input type="text" id="bfHobbies" class="at-input" placeholder="Ужины, чтение, домашний кинотеатр">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfWorkFromHome">Работа из дома</label>' +
      '                  <input type="text" id="bfWorkFromHome" class="at-input" placeholder="Нужен тихий изолированный кабинет">' +
      '                </div>' +
      '              </div>' +
      '            </div>' +

      /* Block 3 */
      '            <div class="at-brief-section" id="bfSec03">' +
      '              <div class="at-brief-sec-head">' +
      '                <span class="at-brief-sec-num">03</span>' +
      '                <h3 class="at-brief-sec-title">Функциональные зоны</h3>' +
      '              </div>' +
      '              <div class="at-form-grid">' +
      '                <div class="at-field">' +
      '                  <label for="bfBedroomsCount">Количество спален</label>' +
      '                  <input type="number" id="bfBedroomsCount" class="at-input" min="0" max="20" value="2">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfBathroomsCount">Количество санузлов</label>' +
      '                  <input type="number" id="bfBathroomsCount" class="at-input" min="0" max="20" value="2">' +
      '                </div>' +
      '                <div class="at-field span-2">' +
      '                  <label for="bfKitchenLiving">Кухня-гостиная</label>' +
      '                  <textarea id="bfKitchenLiving" class="at-textarea" placeholder="Остров, скрытая рабочая зона, большой стол на 10 персон, витрина"></textarea>' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfWardrobes">Гардеробные</label>' +
      '                  <input type="text" id="bfWardrobes" class="at-input" placeholder="Мастер-гардероб + сезонная у входа">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfHomeOffice">Кабинет</label>' +
      '                  <input type="text" id="bfHomeOffice" class="at-input" placeholder="Изолированный кабинет с диваном">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfLaundryRoom">Постирочная</label>' +
      '                  <input type="text" id="bfLaundryRoom" class="at-input" placeholder="Шкаф под сушильную машину и гладильную">' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfBalcony">Балкон / лоджия / терраса</label>' +
      '                  <input type="text" id="bfBalcony" class="at-input" placeholder="Лаунж-зона, уголок для чтения">' +
      '                </div>' +
      '                <div class="at-field span-2">' +
      '                  <label for="bfStorageNotes">Системы хранения</label>' +
      '                  <textarea id="bfStorageNotes" class="at-textarea" placeholder="Встроенные шкафы до потолка, ниши для чемоданов, колясок и техники"></textarea>' +
      '                </div>' +
      '              </div>' +
      '            </div>' +

      /* Block 4 */
      '            <div class="at-brief-section" id="bfSec04">' +
      '              <div class="at-brief-sec-head">' +
      '                <span class="at-brief-sec-num">04</span>' +
      '                <h3 class="at-brief-sec-title">Стиль и атмосфера</h3>' +
      '              </div>' +
      '              <div class="at-field">' +
      '                <span class="at-field-label">Близкие направления (можно выбрать несколько)</span>' +
      '                <div class="at-chip-group">' + stylesHtml + '</div>' +
      '              </div>' +
      '              <div class="at-form-grid">' +
      '                <div class="at-field">' +
      '                  <label for="bfPaletteTone">Характер палитры</label>' +
      '                  <select id="bfPaletteTone" class="at-select">' +
      '                    <option value="warm_neutral">Тёплая нейтральная палитра</option>' +
      '                    <option value="light">Светлая воздушная палитра</option>' +
      '                    <option value="dark">Глубокая контрастная палитра</option>' +
      '                  </select>' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfFavMaterials">Любимые материалы</label>' +
      '                  <input type="text" id="bfFavMaterials" class="at-input" placeholder="Орех, сланец, микроцемент, латунь">' +
      '                </div>' +
      '                <div class="at-field span-2">' +
      '                  <label for="bfDisliked">Что точно не нравится</label>' +
      '                  <input type="text" id="bfDisliked" class="at-input" placeholder="Глянцевые фасады, кислотные акценты, избыточная позолота">' +
      '                </div>' +
      '              </div>' +
      '            </div>' +

      /* Block 5 */
      '            <div class="at-brief-section" id="bfSec05">' +
      '              <div class="at-brief-sec-head">' +
      '                <span class="at-brief-sec-num">05</span>' +
      '                <h3 class="at-brief-sec-title">Услуги и бюджет</h3>' +
      '              </div>' +
      '              <div class="at-form-grid at-form-grid-3">' +
      '                <div class="at-field">' +
      '                  <label for="bfBudgetTier">Класс реализации</label>' +
      '                  <select id="bfBudgetTier" class="at-select">' +
      '                    <option value="comfort_plus">Комфорт+ (110 000 ₽/м²)</option>' +
      '                    <option value="business">Бизнес (192 000 ₽/м²)</option>' +
      '                    <option value="premium">Премиум (330 000 ₽/м²)</option>' +
      '                  </select>' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfEngineering">Инженерия</label>' +
      '                  <select id="bfEngineering" class="at-select">' +
      '                    <option value="standard">Стандарт (× 1.0)</option>' +
      '                    <option value="advanced">Сложная (× 1.15)</option>' +
      '                  </select>' +
      '                </div>' +
      '                <div class="at-field">' +
      '                  <label for="bfReserve">Резерв</label>' +
      '                  <select id="bfReserve" class="at-select">' +
      '                    <option value="0.10">10%</option>' +
      '                    <option value="0.15">15%</option>' +
      '                  </select>' +
      '                </div>' +
      '              </div>' +
      '              <label class="at-toggle-card" for="bfChina" style="margin-bottom:20px;">' +
      '                <span class="at-toggle-info">' +
      '                  <span class="at-toggle-title">Прямой заказ мебели и света в Китае (−25–35%)</span>' +
      '                  <span class="at-toggle-desc">Включить расчёт прямой экономии в итоговый снимок брифа.</span>' +
      '                </span>' +
      '                <span class="at-switch">' +
      '                  <input type="checkbox" id="bfChina" checked>' +
      '                  <span class="at-switch-track"></span>' +
      '                </span>' +
      '              </label>' +
      '              <div class="at-field" style="margin-bottom:20px;">' +
      '                <span class="at-field-label">Необходимые услуги</span>' +
      '                <div class="at-chip-group">' + servicesHtml + '</div>' +
      '              </div>' +
      '              <div class="at-field">' +
      '                <label for="bfNotes">Дополнительные комментарии</label>' +
      '                <textarea id="bfNotes" class="at-textarea" placeholder="Любые пожелания по срокам, 3D-туру 360°, приватности или этапам оплаты"></textarea>' +
      '              </div>' +
      '            </div>' +

      /* Export Bar */
      '            <div class="at-export-bar">' +
      '              <p class="at-export-feedback" id="atExportFeedback">После заполнения обязательных полей (ФИО и телефон) бриф скачается в формате chazi.brief.v1 JSON.</p>' +
      '              <div class="at-export-actions">' +
      '                <button type="button" class="at-btn-ghost" id="atCopyJsonBtn">Скопировать JSON</button>' +
      '                <button type="submit" class="at-btn-primary" id="atExportBtn">Скачать бриф .json (F2)</button>' +
      '              </div>' +
      '            </div>' +

      '          </form>' +
      '        </div>' +

      '      </div>' +
      '    </section>' +

      '  </div>' +
      '</div>'
    );
  }

  function buildCaseModalHTML() {
    return (
      '<div class="at-case-modal" role="dialog" aria-modal="true" aria-label="Монография проекта Chazi" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch>' +
      '  <header class="kw-header">' +
      '    <button type="button" class="at-brand" data-at-close-case style="background:none;border:0;padding:0;cursor:pointer;">' +
             MONOGRAM_SVG +
      '      <span class="at-brand-text">' +
      '        <span class="at-brand-name">CHAZI</span>' +
      '        <span class="at-brand-sub" id="atCaseHeaderCode">OBJ · 00</span>' +
      '      </span>' +
      '    </button>' +
      '    <span class="kw-header-center" id="atCaseHeaderTitle">ПРОЕКТ CHAZI</span>' +
      '    <div class="kw-header-actions">' +
      '      <button type="button" class="kw-back-btn" data-at-close-case>Все проекты</button>' +
      '      <button type="button" class="at-close-btn" data-at-close-case aria-label="Закрыть проект">✕</button>' +
      '    </div>' +
      '  </header>' +
      '  <div class="at-case-scroll" id="atCaseScrollBody" data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch></div>' +
      '  <div class="kw-lightbox" id="kwLightbox" role="dialog" aria-modal="true" aria-label="Просмотр фотографии">' +
      '    <div class="kw-lb-top">' +
      '      <span id="kwLbCounter">01 / 05</span>' +
      '      <button type="button" class="kw-lb-close" id="kwLbClose" aria-label="Закрыть просмотр">✕</button>' +
      '    </div>' +
      '    <div class="kw-lb-stage">' +
      '      <button type="button" class="kw-lb-nav kw-lb-nav--prev" id="kwLbPrev" aria-label="Предыдущее фото">‹</button>' +
      '      <img id="kwLbImg" class="kw-lb-img" src="" alt="">' +
      '      <button type="button" class="kw-lb-nav kw-lb-nav--next" id="kwLbNext" aria-label="Следующее фото">›</button>' +
      '    </div>' +
      '    <div class="kw-lb-caption" id="kwLbCaption"></div>' +
      '  </div>' +
      '</div>'
    );
  }

  /* ========================================================================
     CALCULATOR UI SYNC
     ======================================================================== */

  function updateCalculatorUI() {
    if (!overlayEl) return;
    var est = calcEstimateSafe(calcState);
    var c = CORE();

    var areaInput = overlayEl.querySelector('#atCalcAreaInput');
    var areaRange = overlayEl.querySelector('#atCalcAreaRange');
    if (areaInput && document.activeElement !== areaInput) {
      areaInput.value = calcState.areaM2;
    }
    if (areaRange) {
      areaRange.value = Math.min(600, Math.max(40, calcState.areaM2));
    }

    var under100 = overlayEl.querySelector('#atCalcUnder100');
    if (under100) under100.classList.toggle('is-visible', est.isUnder100);

    overlayEl.querySelectorAll('[data-calc-tier]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-calc-tier') === calcState.budgetTier);
    });
    overlayEl.querySelectorAll('[data-calc-prop]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-calc-prop') === calcState.propertyType);
    });
    overlayEl.querySelectorAll('[data-calc-eng]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-calc-eng') === calcState.engineeringLevel);
    });
    overlayEl.querySelectorAll('[data-calc-reserve]').forEach(function (btn) {
      btn.classList.toggle('is-active', Number(btn.getAttribute('data-calc-reserve')) === calcState.reserveRate);
    });

    var chinaToggle = overlayEl.querySelector('#atCalcChinaToggle');
    if (chinaToggle) chinaToggle.checked = Boolean(calcState.chinaProcurement);

    var tierObj = c && c.TIERS && c.TIERS[calcState.budgetTier];
    var tierHint = overlayEl.querySelector('#atCalcTierRateHint');
    var tierDesc = overlayEl.querySelector('#atCalcTierDesc');
    if (tierHint) tierHint.textContent = fmtRub(est.renovationBasePerM2) + '/м²';
    if (tierDesc && tierObj) tierDesc.textContent = tierObj.description;

    var heroKicker = overlayEl.querySelector('#atHeroKicker');
    var heroTotal = overlayEl.querySelector('#atHeroTotal');
    var heroMeta = overlayEl.querySelector('#atHeroMeta');

    if (heroKicker) {
      heroKicker.textContent = est.chinaProcurement
        ? 'Итого с учётом прямой экономии через Китай'
        : 'Ориентировочный бюджет реализации (с резервом)';
    }
    if (heroTotal) {
      heroTotal.textContent = fmtRub(est.chinaProcurement ? est.renovationWithChinaRub : est.estimatedRenovationTotalRub);
    }
    if (heroMeta) {
      if (est.chinaProcurement) {
        heroMeta.innerHTML =
          '<span class="at-strike">' + escapeHtml(fmtRub(est.estimatedRenovationTotalRub)) + '</span>' +
          '<span class="at-badge-walnut">− ' + escapeHtml(fmtRub(est.chinaSavingsRub)) + ' Китай</span>' +
          '<span>Резерв ' + Math.round(est.reserveRate * 100) + '%: ' + escapeHtml(fmtRub(est.reserveRub)) + '</span>';
      } else {
        heroMeta.innerHTML =
          '<span>Без резерва: ' + escapeHtml(fmtRub(est.subtotalBeforeReserveRub)) + '</span>' +
          '<span>Резерв ' + Math.round(est.reserveRate * 100) + '%: ' + escapeHtml(fmtRub(est.reserveRub)) + '</span>';
      }
    }

    var bdList = overlayEl.querySelector('#atBreakdownList');
    if (bdList) {
      var rows = est.breakdown && est.breakdown.length ? est.breakdown : [];
      var maxShare = rows.reduce(function (m, r) { return Math.max(m, r.sharePct || 0); }, 1);
      bdList.innerHTML = rows
        .map(function (item) {
          var widthPct = Math.max(4, Math.min(100, (item.sharePct / maxShare) * 100));
          return (
            '<div class="at-b-row">' +
            '  <div class="at-b-top">' +
            '    <span class="at-b-label">' + escapeHtml(item.label) + '</span>' +
            '    <span class="at-b-right">' +
            '      <span class="at-b-pct">' + Math.round(item.sharePct) + '%</span>' +
            '      <span class="at-b-val">' + escapeHtml(fmtRub(item.totalRub)) + '</span>' +
            '    </span>' +
            '  </div>' +
            '  <div class="at-b-track"><div class="at-b-fill" style="width:' + widthPct.toFixed(1) + '%"></div></div>' +
            '</div>'
          );
        })
        .join('');
    }

    var dpTotalEl = overlayEl.querySelector('#atDpTotal');
    var dpT1 = overlayEl.querySelector('#atDpT1');
    var dpT2 = overlayEl.querySelector('#atDpT2');
    var dpT3 = overlayEl.querySelector('#atDpT3');
    var kmpEl = overlayEl.querySelector('#atKmpTotal');
    if (dpTotalEl) dpTotalEl.textContent = fmtRub(est.dpTotalRub);
    if (dpT1) dpT1.textContent = fmtRub(est.dpStages.tranche1_40);
    if (dpT2) dpT2.textContent = fmtRub(est.dpStages.tranche2_30);
    if (dpT3) dpT3.textContent = fmtRub(est.dpStages.tranche3_30);
    if (kmpEl) kmpEl.textContent = fmtRub(est.kmpTotalRub);

    var chinaSavedEl = overlayEl.querySelector('#atChinaSavedVal');
    var chinaNoteEl = overlayEl.querySelector('#atChinaPaybackNote');
    if (chinaSavedEl) chinaSavedEl.textContent = fmtRub(est.chinaSavingsRub);
    if (chinaNoteEl) {
      var ratio = est.dpPaybackRatio > 0 ? est.dpPaybackRatio.toFixed(1) : '0.0';
      chinaNoteEl.textContent = est.chinaProcurement
        ? 'Прямая экономия на мебели и свете перекрывает стоимость дизайн-проекта в ' + ratio + '× раза (класс «' + est.budgetTierLabel + '»).'
        : 'Тумблер выключен — показана полная стоимость без учёта прямых поставок. При включении возможна экономия ' + fmtRub(est.chinaSavingsRub) + ' (' + ratio + '× цены ДП).';
    }

    var disc = overlayEl.querySelector('#atCalcDisclaimer');
    if (disc) disc.textContent = est.disclaimer;
  }

  /* ========================================================================
     BRIEF UI SYNC
     ======================================================================== */

  function setVal(sel, val) {
    var el = overlayEl && overlayEl.querySelector(sel);
    if (el) el.value = val == null ? '' : String(val);
  }

  function syncBriefChipsUI() {
    if (!overlayEl) return;
    overlayEl.querySelectorAll('[data-style-chip]').forEach(function (label) {
      var input = label.querySelector('input');
      var id = label.getAttribute('data-style-chip');
      var checked = briefState.styleAndAtmosphere.styles.indexOf(id) >= 0;
      if (input) input.checked = checked;
      label.classList.toggle('is-selected', checked);
    });
    overlayEl.querySelectorAll('[data-service-chip]').forEach(function (label) {
      var input = label.querySelector('input');
      var id = label.getAttribute('data-service-chip');
      var checked = briefState.servicesAndBudget.requestedServices.indexOf(id) >= 0;
      if (input) input.checked = checked;
      label.classList.toggle('is-selected', checked);
    });
  }

  function updateBriefSnapshotUI() {
    if (!overlayEl) return;
    var area = Math.max(1, Number(briefState.object.areaM2) || 100);
    var est = calcEstimateSafe({
      areaM2: area,
      propertyType: briefState.object.propertyType,
      budgetTier: briefState.servicesAndBudget.budgetTier,
      engineeringLevel: briefState.servicesAndBudget.engineeringLevel,
      reserveRate: briefState.servicesAndBudget.reserveRate,
      chinaProcurement: briefState.servicesAndBudget.chinaProcurement,
      anMonthlyRub: briefState.servicesAndBudget.anMonthlyRub
    });
    var under100 = overlayEl.querySelector('#atBriefUnder100');
    if (under100) under100.classList.toggle('is-visible', est.isUnder100);

    var a = overlayEl.querySelector('#atBriefSnapArea');
    var tier = overlayEl.querySelector('#atBriefSnapTier');
    var dp = overlayEl.querySelector('#atBriefSnapDp');
    var tot = overlayEl.querySelector('#atBriefSnapTotal');
    var ch = overlayEl.querySelector('#atBriefSnapChina');
    if (a) a.textContent = fmtNum(area) + ' м²';
    if (tier) tier.textContent = est.budgetTierLabel;
    if (dp) dp.textContent = fmtRub(est.dpTotalRub);
    if (tot) tot.textContent = fmtRub(est.estimatedRenovationTotalRub);
    if (ch) ch.textContent = fmtRub(est.chinaSavingsRub);
  }

  function writeBriefStateToForm() {
    if (!overlayEl) return;
    setVal('#bfFullName', briefState.client.fullName);
    setVal('#bfPhone', briefState.client.phone);
    setVal('#bfTelegram', briefState.client.telegram);
    setVal('#bfEmail', briefState.client.email);

    setVal('#bfPropertyType', briefState.object.propertyType);
    setVal('#bfAreaM2', briefState.object.areaM2);
    setVal('#bfCityComplex', briefState.object.cityOrComplex);
    setVal('#bfCurrentStage', briefState.object.currentStage);
    setVal('#bfDesiredStart', briefState.object.desiredStart);

    setVal('#bfFamilyMembers', briefState.familyAndLifestyle.familyMembers);
    setVal('#bfChildrenAges', briefState.familyAndLifestyle.childrenAges);
    setVal('#bfPets', briefState.familyAndLifestyle.pets);
    setVal('#bfGuests', briefState.familyAndLifestyle.guestsFrequency);
    setVal('#bfHobbies', briefState.familyAndLifestyle.hobbies);
    setVal('#bfWorkFromHome', briefState.familyAndLifestyle.workFromHome);

    setVal('#bfBedroomsCount', briefState.functionalZones.bedroomsCount);
    setVal('#bfBathroomsCount', briefState.functionalZones.bathroomsCount);
    setVal('#bfKitchenLiving', briefState.functionalZones.kitchenLiving);
    setVal('#bfWardrobes', briefState.functionalZones.wardrobes);
    setVal('#bfHomeOffice', briefState.functionalZones.homeOffice);
    setVal('#bfLaundryRoom', briefState.functionalZones.laundryRoom);
    setVal('#bfBalcony', briefState.functionalZones.balconyOrTerrace);
    setVal('#bfStorageNotes', briefState.functionalZones.storageNotes);

    setVal('#bfPaletteTone', briefState.styleAndAtmosphere.paletteTone);
    setVal('#bfFavMaterials', briefState.styleAndAtmosphere.favoriteMaterials);
    setVal('#bfDisliked', briefState.styleAndAtmosphere.dislikedMaterialsOrColors);

    setVal('#bfBudgetTier', briefState.servicesAndBudget.budgetTier);
    setVal('#bfEngineering', briefState.servicesAndBudget.engineeringLevel);
    setVal('#bfReserve', Number(briefState.servicesAndBudget.reserveRate) === 0.15 ? '0.15' : '0.10');
    var bfChina = overlayEl.querySelector('#bfChina');
    if (bfChina) bfChina.checked = Boolean(briefState.servicesAndBudget.chinaProcurement);
    setVal('#bfNotes', briefState.servicesAndBudget.additionalNotes);

    syncBriefChipsUI();
    updateBriefSnapshotUI();
  }

  function readBriefFormToState() {
    if (!overlayEl) return briefState;
    var val = function (sel) {
      var el = overlayEl.querySelector(sel);
      return el ? el.value : '';
    };
    var bfChina = overlayEl.querySelector('#bfChina');

    briefState.client.fullName = val('#bfFullName');
    briefState.client.phone = val('#bfPhone');
    briefState.client.telegram = val('#bfTelegram');
    briefState.client.email = val('#bfEmail');

    briefState.object.propertyType = val('#bfPropertyType') || 'apartment_new';
    briefState.object.needArchOrLandscape = briefState.object.propertyType === 'arch_landscape';
    briefState.object.areaM2 = Math.max(1, Number(val('#bfAreaM2')) || 100);
    briefState.object.cityOrComplex = val('#bfCityComplex');
    briefState.object.currentStage = val('#bfCurrentStage') || 'shell';
    briefState.object.desiredStart = val('#bfDesiredStart');

    briefState.familyAndLifestyle.familyMembers = val('#bfFamilyMembers');
    briefState.familyAndLifestyle.childrenAges = val('#bfChildrenAges');
    briefState.familyAndLifestyle.pets = val('#bfPets');
    briefState.familyAndLifestyle.guestsFrequency = val('#bfGuests');
    briefState.familyAndLifestyle.hobbies = val('#bfHobbies');
    briefState.familyAndLifestyle.workFromHome = val('#bfWorkFromHome');

    briefState.functionalZones.bedroomsCount = Math.max(0, Number(val('#bfBedroomsCount')) || 0);
    briefState.functionalZones.bathroomsCount = Math.max(0, Number(val('#bfBathroomsCount')) || 0);
    briefState.functionalZones.kitchenLiving = val('#bfKitchenLiving');
    briefState.functionalZones.wardrobes = val('#bfWardrobes');
    briefState.functionalZones.homeOffice = val('#bfHomeOffice');
    briefState.functionalZones.laundryRoom = val('#bfLaundryRoom');
    briefState.functionalZones.balconyOrTerrace = val('#bfBalcony');
    briefState.functionalZones.storageNotes = val('#bfStorageNotes');

    var selectedStyles = [];
    overlayEl.querySelectorAll('input[name="briefStyles"]:checked').forEach(function (inp) {
      selectedStyles.push(inp.value);
    });
    briefState.styleAndAtmosphere.styles = selectedStyles;
    briefState.styleAndAtmosphere.paletteTone = val('#bfPaletteTone') || 'warm_neutral';
    briefState.styleAndAtmosphere.favoriteMaterials = val('#bfFavMaterials');
    briefState.styleAndAtmosphere.dislikedMaterialsOrColors = val('#bfDisliked');

    briefState.servicesAndBudget.budgetTier = val('#bfBudgetTier') || 'business';
    briefState.servicesAndBudget.engineeringLevel = val('#bfEngineering') || 'standard';
    briefState.servicesAndBudget.reserveRate = Number(val('#bfReserve')) === 0.15 ? 0.15 : 0.10;
    briefState.servicesAndBudget.chinaProcurement = bfChina ? bfChina.checked : true;

    var selectedServices = [];
    overlayEl.querySelectorAll('input[name="briefServices"]:checked').forEach(function (inp) {
      selectedServices.push(inp.value);
    });
    briefState.servicesAndBudget.requestedServices = selectedServices.length ? selectedServices : ['dp'];
    briefState.servicesAndBudget.additionalNotes = val('#bfNotes');

    return briefState;
  }

  function showFeedback(msg, kind) {
    var fb = overlayEl && overlayEl.querySelector('#atExportFeedback');
    if (!fb) return;
    fb.textContent = msg || '';
    fb.classList.remove('is-error', 'is-success');
    if (kind === 'error') fb.classList.add('is-error');
    if (kind === 'success') fb.classList.add('is-success');
  }

  function setTransferBanner(msg) {
    var b = overlayEl && overlayEl.querySelector('#atTransferBanner');
    if (!b) return;
    if (msg) {
      b.textContent = msg;
      b.classList.add('is-visible');
    } else {
      b.textContent = '';
      b.classList.remove('is-visible');
    }
  }

  function switchTab(tab) {
    activeTab = tab === 'brief' ? 'brief' : 'calculator';
    if (!overlayEl) return;
    overlayEl.querySelectorAll('[data-at-tab]').forEach(function (btn) {
      var active = btn.getAttribute('data-at-tab') === activeTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    overlayEl.querySelectorAll('[data-at-panel]').forEach(function (panel) {
      panel.classList.toggle('is-active', panel.getAttribute('data-at-panel') === activeTab);
    });
  }

  function transferCalcToBrief() {
    briefState.object.areaM2 = calcState.areaM2;
    briefState.object.propertyType = calcState.propertyType;
    briefState.servicesAndBudget.budgetTier = calcState.budgetTier;
    briefState.servicesAndBudget.engineeringLevel = calcState.engineeringLevel;
    briefState.servicesAndBudget.reserveRate = calcState.reserveRate;
    briefState.servicesAndBudget.chinaProcurement = calcState.chinaProcurement;
    if (calcState.chinaProcurement && briefState.servicesAndBudget.requestedServices.indexOf('china') < 0) {
      briefState.servicesAndBudget.requestedServices.push('china');
    }
    writeBriefStateToForm();
    var est = calcEstimateSafe(calcState);
    setTransferBanner(
      'Параметры перенесены из калькулятора: ' +
        fmtNum(calcState.areaM2) +
        ' м² · ' +
        est.budgetTierLabel +
        ' · ' +
        (calcState.propertyType === 'house' ? 'Частный дом' : 'Квартира') +
        ' · Резерв ' +
        Math.round(calcState.reserveRate * 100) +
        '% · Китай ' +
        (calcState.chinaProcurement ? 'включён (−' + fmtRub(est.chinaSavingsRub) + ')' : 'выключен')
    );
    showFeedback('', '');
    switchTab('brief');
  }

  function fillDemoPreset() {
    var c = CORE();
    var preset = c && typeof c.cloneDemoPreset === 'function' ? c.cloneDemoPreset() : null;
    if (preset) {
      briefState.client = Object.assign({}, preset.client);
      briefState.object = Object.assign({}, preset.object);
      briefState.familyAndLifestyle = Object.assign({}, preset.familyAndLifestyle);
      briefState.functionalZones = Object.assign({}, preset.functionalZones);
      briefState.styleAndAtmosphere = Object.assign({}, preset.styleAndAtmosphere, {
        styles: Array.isArray(preset.styleAndAtmosphere.styles)
          ? preset.styleAndAtmosphere.styles.slice()
          : ['minimalism']
      });
      briefState.servicesAndBudget = Object.assign({}, preset.servicesAndBudget, {
        reserveRate: 0.10,
        anMonthlyRub: 65000,
        requestedServices: Array.isArray(preset.servicesAndBudget.requestedServices)
          ? preset.servicesAndBudget.requestedServices.slice()
          : ['dp', 'an', 'kmp', 'china']
      });
    } else {
      briefState.client = {
        fullName: 'Каншоев Тимур Муратович',
        phone: '+7 (928) 700-14-28',
        telegram: '@timur_kanshoev',
        email: 't.kanshoev@example.ru'
      };
      briefState.object.areaM2 = 215;
      briefState.object.cityOrComplex = 'г. Нальчик, ЖК «Эльбрус Парк», корпус 2';
      briefState.servicesAndBudget.budgetTier = 'business';
    }
    writeBriefStateToForm();
    setTransferBanner('Демо-пример загружен: 215 м² · ЖК «Эльбрус Парк» · класс «Бизнес». Можно сразу скачать JSON для Chazi Studio.');
    showFeedback('', '');
  }

  function buildValidatedPayload() {
    readBriefFormToState();

    var nameInput = overlayEl.querySelector('#bfFullName');
    var phoneInput = overlayEl.querySelector('#bfPhone');
    if (nameInput) nameInput.classList.remove('is-invalid');
    if (phoneInput) phoneInput.classList.remove('is-invalid');

    var name = String(briefState.client.fullName || '').trim();
    var phone = String(briefState.client.phone || '').trim();
    var pane = overlayEl.querySelector('#atBriefScrollPane');

    if (name.length < 1) {
      showFeedback('Укажите, пожалуйста, ФИО — это обязательное поле для экспорта в Chazi Studio.', 'error');
      notifyToast('Заполните обязательное поле: ФИО');
      if (nameInput) {
        nameInput.classList.add('is-invalid');
        if (pane) pane.scrollTo({ top: Math.max(0, nameInput.offsetTop - 120), behavior: 'smooth' });
        nameInput.focus();
      }
      return null;
    }
    if (phone.length < 5) {
      showFeedback('Укажите, пожалуйста, контактный телефон (минимум 5 символов).', 'error');
      notifyToast('Заполните обязательное поле: Телефон');
      if (phoneInput) {
        phoneInput.classList.add('is-invalid');
        if (pane) pane.scrollTo({ top: Math.max(0, phoneInput.offsetTop - 120), behavior: 'smooth' });
        phoneInput.focus();
      }
      return null;
    }

    var c = CORE();
    if (!c || typeof c.buildBriefPayload !== 'function') {
      showFeedback('Ошибка: модуль ChaziCore (shared/chazi-core.js) не загружен.', 'error');
      return null;
    }

    var payload = c.buildBriefPayload(briefState, 'F2');
    payload.sourceVariant = 'F2';
    global.__lastExportedBrief = payload;
    return payload;
  }

  function handleBriefSubmit(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    var payload = buildValidatedPayload();
    if (!payload) return;

    var c = CORE();
    var filename = 'chazi-brief.json';
    try {
      if (c && typeof c.downloadBriefJson === 'function') {
        var res = c.downloadBriefJson(payload);
        if (res && res.filename) filename = res.filename;
      }
      showFeedback(
        'Готово · ' + filename + ' (schema ' + payload.schemaVersion + ', sourceVariant: ' + payload.sourceVariant + '). Если превью блокирует скачивание — нажмите «Скопировать JSON».',
        'success'
      );
      notifyToast('Бриф сформирован: ' + filename);
    } catch (_) {
      showFeedback('Файл сформирован, но автоскачивание заблокировано — используйте «Скопировать JSON».', 'error');
      notifyToast('Используйте кнопку «Скопировать JSON»');
    }
  }

  function handleCopyJson() {
    var payload = buildValidatedPayload();
    if (!payload) return;
    var text = JSON.stringify(payload, null, 2);
    copyJsonText(text).then(function (ok) {
      if (ok) {
        showFeedback('JSON брифа скопирован в буфер обмена (schema ' + payload.schemaVersion + ', sourceVariant: F2).', 'success');
        notifyToast('JSON брифа скопирован в буфер');
      } else {
        showFeedback('Не удалось скопировать автоматически — скачайте файл через кнопку справа.', 'error');
      }
    });
  }

  /* ========================================================================
     LIGHTBOX (CLEAN FULLSCREEN GALLERY VIEWER)
     ======================================================================== */

  function openLightbox(caseItem, idx) {
    if (!lightboxEl || !caseItem || !caseItem.renders.length) return;
    currentCaseId = caseItem.id;
    isLightboxOpen = true;
    updateLightboxSlide(caseItem, idx);
    lightboxEl.classList.add('is-open');
  }

  function updateLightboxSlide(caseItem, idx) {
    if (!lightboxEl || !caseItem || !caseItem.renders.length) return;
    var total = caseItem.renders.length;
    currentRenderIdx = ((idx % total) + total) % total;
    var r = caseItem.renders[currentRenderIdx];
    var img = lightboxEl.querySelector('#kwLbImg');
    var cap = lightboxEl.querySelector('#kwLbCaption');
    var counter = lightboxEl.querySelector('#kwLbCounter');
    if (img) {
      img.src = RENDERS_BASE + r.file;
      img.alt = caseItem.title + ' — ' + r.caption;
    }
    if (cap) cap.textContent = r.caption;
    if (counter) {
      counter.textContent = String(currentRenderIdx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
    }
  }

  function closeLightbox() {
    if (!lightboxEl) return;
    isLightboxOpen = false;
    lightboxEl.classList.remove('is-open');
  }

  /* ========================================================================
     KELLY WEARSTLER EDITORIAL CASE MONOGRAPH RENDER
     ======================================================================== */

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function renderCaseContent(caseItem) {
    if (!caseEl || !caseItem) return;
    currentRenderIdx = 0;

    var hTitle = caseEl.querySelector('#atCaseHeaderTitle');
    var hCode = caseEl.querySelector('#atCaseHeaderCode');
    if (hTitle) hTitle.textContent = caseItem.title;
    if (hCode) hCode.textContent = caseItem.code + ' · ' + caseItem.areaM2 + ' м²';

    var est = calcEstimateSafe({
      areaM2: caseItem.areaM2,
      propertyType: caseItem.propertyType,
      budgetTier: caseItem.budgetTier,
      engineeringLevel: 'standard',
      reserveRate: 0.10,
      chinaProcurement: true
    });
    var payback = est.dpPaybackRatio > 0 ? est.dpPaybackRatio.toFixed(1) : '2.5';
    var renders = caseItem.renders;
    var r0 = renders[0];
    var r1 = renders[1] || r0;
    var r2 = renders[2] || r0;
    var r3 = renders[3] || r1;
    var r4 = renders[4] || r0;

    var essayHtml = caseItem.essay
      .map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; })
      .join('');

    var paletteHtml = caseItem.palette
      .map(function (sw) {
        return (
          '<div class="kw-swatch-item">' +
          '  <span class="kw-swatch-box" style="background:' + escapeHtml(sw.hex) + '"></span>' +
          '  <div class="kw-swatch-meta">' +
          '    <span class="kw-swatch-name">' + escapeHtml(sw.name) + '</span>' +
          '    <span class="kw-swatch-hex">' + escapeHtml(sw.hex) + '</span>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    var otherIds = CASE_ORDER.filter(function (id) { return id !== caseItem.id; });
    var nextCardsHtml = otherIds
      .map(function (id) {
        var other = CASE_DATA[id];
        if (!other) return '';
        var thumb = other.renders[0];
        return (
          '<button type="button" class="kw-next-card" data-kw-switch-case="' + escapeHtml(other.id) + '">' +
          '  <div class="kw-next-thumb">' +
          '    <img src="' + escapeHtml(RENDERS_BASE + thumb.file) + '" alt="' + escapeHtml(other.title) + '" loading="lazy">' +
          '  </div>' +
          '  <span class="kw-next-meta">' + escapeHtml(other.code + ' · ' + other.areaM2 + ' м² · ' + other.year) + '</span>' +
          '  <span class="kw-next-name">' + escapeHtml(other.title) + '</span>' +
          '</button>'
        );
      })
      .join('');

    var scroller = caseEl.querySelector('#atCaseScrollBody');
    if (!scroller) return;

    scroller.innerHTML =
      /* 1. Full-bleed Opening Hero (100vw × 88vh) */
      '<section class="kw-hero">' +
      '  <button type="button" class="kw-hero-media" data-kw-lb-idx="0" aria-label="Открыть фотографию на весь экран">' +
      '    <img class="kw-hero-img" src="' + escapeHtml(RENDERS_BASE + r0.file) + '" alt="' + escapeHtml(caseItem.title + ' — ' + r0.caption) + '">' +
      '  </button>' +
      '  <div class="kw-hero-scrim"></div>' +
      '  <div class="kw-hero-top">' +
      '    <span>' + escapeHtml(caseItem.location + ' · ' + caseItem.propertyTypeLabel) + '</span>' +
      '    <span>' + escapeHtml(caseItem.year + ' · ' + fmtNum(caseItem.areaM2) + ' м²') + '</span>' +
      '  </div>' +
      '  <div class="kw-hero-bottom">' +
      '    <h2 class="kw-hero-title">' + escapeHtml(caseItem.title) + '</h2>' +
      '    <div class="kw-hero-caption">' +
      '      <span>' + escapeHtml(r0.caption) + '</span>' +
      '      <span class="kw-hero-scroll-hint">Листайте ↓</span>' +
      '    </div>' +
      '  </div>' +
      '</section>' +

      /* 2. Monograph Metadata Strip & Essay */
      '<section class="kw-monograph">' +
      '  <div class="kw-meta-strip">' +
      '    <div class="kw-meta-cell"><span>Локация</span><strong>' + escapeHtml(caseItem.location) + '</strong></div>' +
      '    <div class="kw-meta-cell"><span>Площадь</span><strong>' + fmtNum(caseItem.areaM2) + ' м²</strong></div>' +
      '    <div class="kw-meta-cell"><span>Тип объекта</span><strong>' + escapeHtml(caseItem.propertyTypeLabel) + '</strong></div>' +
      '    <div class="kw-meta-cell"><span>Класс</span><strong>' + escapeHtml(caseItem.budgetTierLabel) + '</strong></div>' +
      '    <div class="kw-meta-cell"><span>Срок реализации</span><strong>' + escapeHtml(caseItem.duration) + '</strong></div>' +
      '    <div class="kw-meta-cell kw-meta-cell--walnut"><span>Экономия Китай</span><strong>− ' + escapeHtml(fmtRub(est.chinaSavingsRub)) + '</strong></div>' +
      '  </div>' +
      '  <div class="kw-essay-grid">' +
      '    <div>' +
      '      <div class="kw-essay-kicker">' + escapeHtml(caseItem.code + ' · Монография проекта') + '</div>' +
      '      <h3 class="kw-essay-sub">' + caseItem.essayHeading + '</h3>' +
      '    </div>' +
      '    <div class="kw-essay-body">' + essayHtml + '</div>' +
      '  </div>' +
      '</section>' +

      /* 3. Asymmetric Magazine Gallery — Full-width Spread 1 */
      '<figure class="kw-spread-full">' +
      '  <button type="button" class="kw-media-btn" data-kw-lb-idx="1" aria-label="Открыть фото 02">' +
      '    <img src="' + escapeHtml(RENDERS_BASE + r1.file) + '" alt="' + escapeHtml(caseItem.title + ' — ' + r1.caption) + '" loading="lazy">' +
      '  </button>' +
      '  <figcaption class="kw-figcap">' +
      '    <span>' + escapeHtml(r1.caption) + '</span>' +
      '    <span class="kw-figcap-num">' + pad2(2) + ' / ' + pad2(renders.length) + '</span>' +
      '  </figcaption>' +
      '</figure>' +

      /* 4. Asymmetric Diptych 62% / 38% */
      '<section class="kw-diptych">' +
      '  <div class="kw-diptych-main">' +
      '    <button type="button" class="kw-media-btn" data-kw-lb-idx="2" aria-label="Открыть фото 03">' +
      '      <img src="' + escapeHtml(RENDERS_BASE + r2.file) + '" alt="' + escapeHtml(caseItem.title + ' — ' + r2.caption) + '" loading="lazy">' +
      '    </button>' +
      '    <div class="kw-figcap kw-figcap--flush">' +
      '      <span>' + escapeHtml(r2.caption) + '</span>' +
      '      <span class="kw-figcap-num">' + pad2(3) + ' / ' + pad2(renders.length) + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="kw-diptych-side">' +
      '    <button type="button" class="kw-media-btn" data-kw-lb-idx="3" aria-label="Открыть фото 04">' +
      '      <img src="' + escapeHtml(RENDERS_BASE + r3.file) + '" alt="' + escapeHtml(caseItem.title + ' — ' + r3.caption) + '" loading="lazy">' +
      '    </button>' +
      '    <div class="kw-figcap kw-figcap--flush">' +
      '      <span>' + escapeHtml(r3.caption) + '</span>' +
      '      <span class="kw-figcap-num">' + pad2(4) + ' / ' + pad2(renders.length) + '</span>' +
      '    </div>' +
      '    <p class="kw-diptych-note">' + escapeHtml(caseItem.diptychNote) + '</p>' +
      '  </div>' +
      '</section>' +

      /* 5. Editorial Quote + Tactile Palette Swatches */
      '<section class="kw-quote-palette">' +
      '  <blockquote class="kw-pullquote">' +
           escapeHtml(caseItem.quote) +
      '    <cite class="kw-pullquote-cite">' + escapeHtml(caseItem.quoteAuthor) + '</cite>' +
      '  </blockquote>' +
      '  <div>' +
      '    <div class="kw-essay-kicker" style="margin-bottom:18px;">Тактильная палитра проекта</div>' +
      '    <div class="kw-palette-grid">' + paletteHtml + '</div>' +
      '  </div>' +
      '</section>' +

      /* 6. Second Full-width Spread */
      '<figure class="kw-spread-full" style="padding-bottom:clamp(44px,7vh,88px);">' +
      '  <button type="button" class="kw-media-btn" data-kw-lb-idx="4" aria-label="Открыть фото 05">' +
      '    <img src="' + escapeHtml(RENDERS_BASE + r4.file) + '" alt="' + escapeHtml(caseItem.title + ' — ' + r4.caption) + '" loading="lazy">' +
      '  </button>' +
      '  <figcaption class="kw-figcap">' +
      '    <span>' + escapeHtml(r4.caption) + '</span>' +
      '    <span class="kw-figcap-num">' + pad2(5) + ' / ' + pad2(renders.length) + '</span>' +
      '  </figcaption>' +
      '</figure>' +

      /* 7. Architectural Private 3D-Tour 360° & China Savings (−25–35%) */
      '<section class="kw-services-split">' +
      '  <div class="kw-service-panel kw-service-panel--tour">' +
      '    <div>' +
      '      <div class="kw-essay-kicker">Приватный 3D-тур 360°</div>' +
      '      <h4 class="kw-service-title">Погружение до начала ремонта</h4>' +
      '      <p class="kw-service-text">Для каждого проекта мы создаём интерактивный 3D-тур 360°. Приватные ссылки туров клиентов защищены и <strong>не публикуются на сайте</strong> — демонстрация доступна на личной встрече в студии в Нальчике.</p>' +
      '    </div>' +
      '    <span class="at-label-hint">Доступ по запросу · защита приватности клиентов</span>' +
      '  </div>' +
      '  <div class="kw-service-panel kw-service-panel--china">' +
      '    <div>' +
      '      <div class="kw-essay-kicker">Прямые поставки · Китай −25–35%</div>' +
      '      <div class="kw-china-big">' + escapeHtml(fmtRub(est.chinaSavingsRub)) + '</div>' +
      '      <p class="kw-service-text" style="margin-bottom:24px;">Экономия перекрывает стоимость дизайн-проекта в <strong>' + escapeHtml(payback) + '× раза</strong>. ' + escapeHtml(caseItem.chinaNote) + '</p>' +
      '    </div>' +
      '    <button type="button" class="at-btn-primary" id="atCaseDiscussBtn">Обсудить похожий проект → открыть бриф</button>' +
      '  </div>' +
      '</section>' +

      /* 8. Bottom Cross-Navigation «Другие проекты» (like Lupine / Second Act) */
      '<section class="kw-next-projects">' +
      '  <div class="kw-next-head">' +
      '    <div>' +
      '      <div class="kw-essay-kicker" style="margin-bottom:8px;">Архив студии</div>' +
      '      <h3 class="kw-next-title">Другие проекты</h3>' +
      '    </div>' +
      '    <button type="button" class="kw-back-btn" data-at-close-case>Ко всем разделам</button>' +
      '  </div>' +
      '  <div class="kw-next-grid">' + nextCardsHtml + '</div>' +
      '</section>';

    /* Bind Lightbox triggers */
    scroller.querySelectorAll('[data-kw-lb-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-kw-lb-idx')) || 0;
        openLightbox(caseItem, idx);
      });
    });

    /* Bind Cross-Navigation to other projects */
    scroller.querySelectorAll('[data-kw-switch-case]').forEach(function (card) {
      card.addEventListener('click', function () {
        var nextId = card.getAttribute('data-kw-switch-case');
        var nextItem = CASE_DATA[nextId];
        if (!nextItem) return;
        closeLightbox();
        currentCaseId = nextId;
        renderCaseContent(nextItem);
        scroller.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    /* Bind Close buttons inside new markup */
    scroller.querySelectorAll('[data-at-close-case]').forEach(function (btn) {
      btn.addEventListener('click', closeCase);
    });

    /* Bind Discuss similar project -> Brief */
    var discussBtn = scroller.querySelector('#atCaseDiscussBtn');
    if (discussBtn) {
      discussBtn.addEventListener('click', function () {
        calcState.areaM2 = caseItem.areaM2;
        calcState.propertyType = caseItem.propertyType;
        calcState.budgetTier = caseItem.budgetTier;
        calcState.chinaProcurement = true;

        briefState.object.areaM2 = caseItem.areaM2;
        briefState.object.propertyType = caseItem.propertyType;
        briefState.servicesAndBudget.budgetTier = caseItem.budgetTier;
        briefState.servicesAndBudget.chinaProcurement = true;
        briefState.servicesAndBudget.additionalNotes =
          'Ориентир по эстетике и составу проекта: «' + caseItem.title + '» (' + caseItem.areaM2 + ' м²).';

        closeCase();
        openAtelier('brief');
        setTransferBanner(
          'Параметры подставлены по проекту «' +
            caseItem.title +
            '» (' +
            caseItem.areaM2 +
            ' м², ' +
            caseItem.budgetTierLabel +
            ').'
        );
      });
    }

    scroller.scrollTop = 0;
  }

  /* ========================================================================
     PUBLIC API
     ======================================================================== */

  function openAtelier(tab) {
    mount();
    var wasOpen = isOverlayOpen;
    if (isCaseOpen) {
      closeCase();
    }
    function showNow() {
      switchTab(tab || 'calculator');
      updateCalculatorUI();
      writeBriefStateToForm();
      isOverlayOpen = true;
      overlayEl.classList.add('is-open');
      syncBodyLock();
    }
    if (wasOpen) {
      showNow();
    } else {
      triggerCurtain(showNow);
    }
  }

  function closeAtelier() {
    if (!overlayEl) return;
    isOverlayOpen = false;
    overlayEl.classList.remove('is-open');
    syncBodyLock();
    try {
      if (global.location && global.location.hash === '#brief' && global.history && typeof global.history.replaceState === 'function') {
        global.history.replaceState(null, '', global.location.pathname + global.location.search);
      }
    } catch (_) {}
  }

  function openCase(caseId) {
    mount();
    var item = CASE_DATA[caseId];
    if (!item) return;
    var wasOpen = isCaseOpen;
    if (isOverlayOpen) {
      closeAtelier();
    }
    function showCaseNow() {
      closeLightbox();
      currentCaseId = caseId;
      renderCaseContent(item);
      isCaseOpen = true;
      caseEl.classList.add('is-open');
      syncBodyLock();
    }
    if (wasOpen) {
      showCaseNow();
    } else {
      triggerCurtain(showCaseNow);
    }
  }

  function closeCase() {
    if (!caseEl) return;
    closeLightbox();
    isCaseOpen = false;
    currentCaseId = null;
    caseEl.classList.remove('is-open');
    syncBodyLock();
  }

  /* ========================================================================
     MOUNT & EVENTS
     ======================================================================== */

  function mount() {
    if (mounted) return;
    ensureRoots();

    overlayRoot.innerHTML = buildOverlayHTML();
    caseRoot.innerHTML = buildCaseModalHTML();

    overlayEl = overlayRoot.querySelector('.at-overlay');
    caseEl = caseRoot.querySelector('.at-case-modal');
    lightboxEl = caseRoot.querySelector('#kwLightbox');

    /* Tab switching */
    overlayEl.querySelectorAll('[data-at-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-at-tab'));
      });
    });

    /* Close overlay */
    overlayEl.querySelectorAll('[data-at-close-overlay]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        if (el.tagName === 'A') ev.preventDefault();
        closeAtelier();
      });
    });

    /* Close case */
    caseEl.querySelectorAll('[data-at-close-case]').forEach(function (el) {
      el.addEventListener('click', closeCase);
    });

    /* Lightbox controls */
    if (lightboxEl) {
      var lbClose = lightboxEl.querySelector('#kwLbClose');
      var lbPrev = lightboxEl.querySelector('#kwLbPrev');
      var lbNext = lightboxEl.querySelector('#kwLbNext');
      if (lbClose) lbClose.addEventListener('click', closeLightbox);
      if (lbPrev) {
        lbPrev.addEventListener('click', function () {
          var item = CASE_DATA[currentCaseId];
          if (item) updateLightboxSlide(item, currentRenderIdx - 1);
        });
      }
      if (lbNext) {
        lbNext.addEventListener('click', function () {
          var item = CASE_DATA[currentCaseId];
          if (item) updateLightboxSlide(item, currentRenderIdx + 1);
        });
      }
      lightboxEl.addEventListener('click', function (ev) {
        if (ev.target === lightboxEl) closeLightbox();
      });
    }

    /* Brief 5-block sidebar navigation */
    var briefScrollPane = overlayEl.querySelector('#atBriefScrollPane');
    var briefPanel = overlayEl.querySelector('.at-panel[data-at-panel="brief"]');
    var stepButtons = overlayEl.querySelectorAll('[data-brief-jump]');

    stepButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-brief-jump');
        var targetEl = overlayEl.querySelector('#' + targetId);
        stepButtons.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        if (!targetEl) return;
        if (briefScrollPane && briefScrollPane.scrollHeight > briefScrollPane.clientHeight + 4) {
          var paneRect = briefScrollPane.getBoundingClientRect();
          var targetRect = targetEl.getBoundingClientRect();
          var nextTop = briefScrollPane.scrollTop + (targetRect.top - paneRect.top) - 18;
          briefScrollPane.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
        } else if (briefPanel && briefPanel.scrollHeight > briefPanel.clientHeight + 4) {
          var pRect = briefPanel.getBoundingClientRect();
          var tRect = targetEl.getBoundingClientRect();
          var pTop = briefPanel.scrollTop + (tRect.top - pRect.top) - 18;
          briefPanel.scrollTo({ top: Math.max(0, pTop), behavior: 'smooth' });
        } else if (typeof targetEl.scrollIntoView === 'function') {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    if (briefScrollPane) {
      briefScrollPane.addEventListener('scroll', function () {
        var paneTop = briefScrollPane.getBoundingClientRect().top + 120;
        var activeId = 'bfSec01';
        overlayEl.querySelectorAll('.at-brief-section').forEach(function (sec) {
          if (sec.getBoundingClientRect().top <= paneTop) {
            activeId = sec.id;
          }
        });
        stepButtons.forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-brief-jump') === activeId);
        });
      }, { passive: true });
    }

    var sidebarExportBtn = overlayEl.querySelector('#atSidebarExportBtn');
    if (sidebarExportBtn) {
      sidebarExportBtn.addEventListener('click', function () {
        handleBriefSubmit(null);
      });
    }

    var copyJsonBtn = overlayEl.querySelector('#atCopyJsonBtn');
    if (copyJsonBtn) {
      copyJsonBtn.addEventListener('click', handleCopyJson);
    }

    /* Calculator area controls + architectural − / + steppers (step 5 m²) */
    var areaInput = overlayEl.querySelector('#atCalcAreaInput');
    var areaRange = overlayEl.querySelector('#atCalcAreaRange');
    var areaDec = overlayEl.querySelector('#atAreaDec');
    var areaInc = overlayEl.querySelector('#atAreaInc');

    function setArea(nextVal) {
      var clamped = Math.max(20, Math.min(2000, Math.round(Number(nextVal) || 215)));
      calcState.areaM2 = clamped;
      if (areaInput) areaInput.value = clamped;
      if (areaRange) areaRange.value = Math.min(600, Math.max(40, clamped));
      updateCalculatorUI();
    }

    if (areaInput) {
      areaInput.addEventListener('input', function () {
        var v = Number(areaInput.value);
        if (Number.isFinite(v) && v > 0) {
          calcState.areaM2 = Math.min(2000, v);
          updateCalculatorUI();
        }
      });
    }
    if (areaRange) {
      areaRange.addEventListener('input', function () {
        setArea(Number(areaRange.value) || 215);
      });
    }
    if (areaDec) {
      areaDec.addEventListener('click', function () {
        setArea(calcState.areaM2 - 5);
      });
    }
    if (areaInc) {
      areaInc.addEventListener('click', function () {
        setArea(calcState.areaM2 + 5);
      });
    }

    overlayEl.querySelectorAll('[data-calc-tier]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        calcState.budgetTier = btn.getAttribute('data-calc-tier');
        updateCalculatorUI();
      });
    });

    overlayEl.querySelectorAll('[data-calc-prop]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        calcState.propertyType = btn.getAttribute('data-calc-prop');
        updateCalculatorUI();
      });
    });

    overlayEl.querySelectorAll('[data-calc-eng]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        calcState.engineeringLevel = btn.getAttribute('data-calc-eng');
        updateCalculatorUI();
      });
    });

    overlayEl.querySelectorAll('[data-calc-reserve]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        calcState.reserveRate = Number(btn.getAttribute('data-calc-reserve')) === 0.15 ? 0.15 : 0.10;
        updateCalculatorUI();
      });
    });

    var chinaToggle = overlayEl.querySelector('#atCalcChinaToggle');
    if (chinaToggle) {
      chinaToggle.addEventListener('change', function () {
        calcState.chinaProcurement = chinaToggle.checked;
        updateCalculatorUI();
      });
    }

    var transferBtn = overlayEl.querySelector('#atTransferToBriefBtn');
    if (transferBtn) {
      transferBtn.addEventListener('click', transferCalcToBrief);
    }

    /* Brief controls */
    var demoBtn = overlayEl.querySelector('#atFillDemoBtn');
    if (demoBtn) {
      demoBtn.addEventListener('click', fillDemoPreset);
    }

    var briefForm = overlayEl.querySelector('#atBriefForm');
    if (briefForm) {
      briefForm.addEventListener('submit', handleBriefSubmit);
      briefForm.addEventListener('input', function () {
        readBriefFormToState();
        updateBriefSnapshotUI();
      });
      briefForm.addEventListener('change', function () {
        readBriefFormToState();
        syncBriefChipsUI();
        updateBriefSnapshotUI();
      });
    }

    updateCalculatorUI();
    writeBriefStateToForm();
    mounted = true;
  }

  function bindGlobalListeners() {
    document.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || typeof target.closest !== 'function') return;

      var atelierTrigger = target.closest('[data-open-atelier]');
      if (atelierTrigger) {
        ev.preventDefault();
        var tab = atelierTrigger.getAttribute('data-open-atelier') || 'calculator';
        openAtelier(tab);
        return;
      }

      var caseTrigger = target.closest('[data-open-case]');
      if (caseTrigger) {
        ev.preventDefault();
        var caseId = caseTrigger.getAttribute('data-open-case');
        if (caseId) openCase(caseId);
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (isLightboxOpen) {
        var item = CASE_DATA[currentCaseId];
        if (ev.key === 'Escape') {
          closeLightbox();
          return;
        }
        if (ev.key === 'ArrowLeft' && item) {
          updateLightboxSlide(item, currentRenderIdx - 1);
          return;
        }
        if (ev.key === 'ArrowRight' && item) {
          updateLightboxSlide(item, currentRenderIdx + 1);
          return;
        }
      }

      if (ev.key === 'Enter' || ev.key === ' ') {
        var active = document.activeElement;
        if (active && active.classList && active.classList.contains('condition-row') && active.hasAttribute('data-open-atelier')) {
          ev.preventDefault();
          openAtelier(active.getAttribute('data-open-atelier') || 'calculator');
          return;
        }
      }
      if (ev.key === 'Escape') {
        if (isCaseOpen) {
          closeCase();
        } else if (isOverlayOpen) {
          closeAtelier();
        }
      }
    });

    global.addEventListener('hashchange', handleHash);
  }

  function handleHash() {
    var hash = (global.location && global.location.hash) || '';
    if (hash === '#brief') {
      openAtelier('brief');
    }
  }

  /* Expose public API + alias */
  var api = {
    open: openAtelier,
    close: closeAtelier,
    openCase: openCase,
    closeCase: closeCase
  };
  global.ChaziV3Atelier = api;
  global.ChaziAtelier = api;

  /* Auto-init */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      mount();
      bindGlobalListeners();
      handleHash();
    });
  } else {
    mount();
    bindGlobalListeners();
    handleHash();
  }
})(typeof window !== 'undefined' ? window : globalThis);
