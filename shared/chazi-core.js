/*
 * CHAZI Studio — Shared Core (Pure Data & Math, NO HTML/CSS)
 * Single source of truth for F1, F2, F3, F4 websites (chazi.ru).
 */
(function (global) {
  'use strict';

  var STUDIO_CONTACTS = {
    brand: 'CHAZI',
    brandFull: 'Студия частных интерьеров CHAZI',
    legalName: 'Дзамихова Чазибан Анатольевна',
    inn: '071507795978',
    city: 'г. Нальчик, КБР',
    region: 'Нальчик / КБР / СКФО',
    coordinates: '43.4853° N, 43.6071° E',
    phone: '+7 (903) 494-87-97',
    phoneHref: 'tel:+79034948797',
    whatsappHref: 'https://wa.me/79034948797',
    email: 'chaziban@mail.ru',
    telegram: '@chazikardanova',
    telegramHref: 'https://t.me/chazikardanova',
    instagram: '@chazikardanova',
    instagramHref: 'https://instagram.com/chazikardanova',
    website: 'chazi.ru',
    positioning: 'Частные интерьеры полного цикла от 100 м² — новостройки и частные дома, от бетона до заселения.'
  };

  var RATES = {
    minAreaM2: 100,
    dpRatePerM2: 7000,
    dpTranches: [
      { key: 'tranche1_40', label: 'Этап 1 · Планировочное решение (ПР)', share: 0.40 },
      { key: 'tranche2_30', label: 'Этап 2 · 3D-визуализация и 3D-тур 360°', share: 0.30 },
      { key: 'tranche3_30', label: 'Этап 3 · Рабочие чертежи и Альбом мебели А4', share: 0.30 }
    ],
    kmpRatePerM2: 2000,
    kmpActiveMonths: 6,
    anMinMonthly: 55000,
    anMaxMonthly: 75000,
    anDefaultMonthly: 65000,
    anVisitsPerMonth: 4,
    anVisitDays: 'Вт / Чт (плановые выезды, пакетный разбор)',
    pauseModeA: 15000,
    pauseModeB: 0,
    pauseIndex6to12: 0.15,
    pauseIndex12plus: 0.25,
    auditPerM2: 500,
    auditMinRub: 35000,
    consultMinRub: 15000,
    consultMaxRub: 25000,
    consultCreditDays: 14,
    estimateDisclaimer: 'Расчёт является предварительным ориентиром для планирования бюджета (±15–20%). Точная смета строительных работ формируется прорабом по готовым рабочим чертежам, а точная смета комплектации — по утверждённым спецификациям.'
  };

  var TIER_ORDER = ['comfort_plus', 'business', 'premium'];

  var TIERS = {
    comfort_plus: {
      id: 'comfort_plus',
      label: 'Комфорт+',
      shortLabel: 'Комфорт+',
      basePerM2: 110000,
      chinaSavingsPerM2: 9000,
      description: 'Практичная современная отделка, проверенные европейские и российские бренды, базовая заказная мебель.',
      items: [
        { key: 'smr', label: 'Строительно-монтажные работы (СМР)', perM2: 22000 },
        { key: 'rough', label: 'Черновые материалы и инженерия', perM2: 18000 },
        { key: 'finish', label: 'Чистовая отделка (плитка, пол, стены, лепнина)', perM2: 18000 },
        { key: 'plumbing_elec', label: 'Сантехника, двери, электрика (чистовая)', perM2: 12000 },
        { key: 'lighting', label: 'Освещение', perM2: 6000 },
        { key: 'furniture', label: 'Корпусная и мягкая мебель, кухня, техника', perM2: 30000 },
        { key: 'textile', label: 'Текстиль и декор', perM2: 4000 }
      ]
    },
    business: {
      id: 'business',
      label: 'Бизнес',
      shortLabel: 'Бизнес',
      basePerM2: 192000,
      chinaSavingsPerM2: 18000,
      description: 'Натуральные шпоны, керамогранит крупного формата, трековый и архитектурный свет, индивидуальная мебель.',
      items: [
        { key: 'smr', label: 'Строительно-монтажные работы (СМР)', perM2: 35000 },
        { key: 'rough', label: 'Черновые материалы и инженерия', perM2: 28000 },
        { key: 'finish', label: 'Чистовая отделка (плитка, пол, стены, лепнина)', perM2: 32000 },
        { key: 'plumbing_elec', label: 'Сантехника, двери, электрика (чистовая)', perM2: 22000 },
        { key: 'lighting', label: 'Освещение', perM2: 12000 },
        { key: 'furniture', label: 'Корпусная и мягкая мебель, кухня, техника', perM2: 55000 },
        { key: 'textile', label: 'Текстиль и декор', perM2: 8000 }
      ]
    },
    premium: {
      id: 'premium',
      label: 'Премиум',
      shortLabel: 'Премиум',
      basePerM2: 330000,
      chinaSavingsPerM2: 32000,
      description: 'Природный камень, массив дерева, авторский свет, сложная столярка, премиальная встроенная техника.',
      items: [
        { key: 'smr', label: 'Строительно-монтажные работы (СМР)', perM2: 55000 },
        { key: 'rough', label: 'Черновые материалы и инженерия', perM2: 45000 },
        { key: 'finish', label: 'Чистовая отделка (плитка, пол, стены, лепнина)', perM2: 55000 },
        { key: 'plumbing_elec', label: 'Сантехника, двери, электрика (чистовая)', perM2: 40000 },
        { key: 'lighting', label: 'Освещение', perM2: 25000 },
        { key: 'furniture', label: 'Корпусная и мягкая мебель, кухня, техника', perM2: 95000 },
        { key: 'textile', label: 'Текстиль и декор', perM2: 15000 }
      ]
    }
  };

  var PROPERTY_TYPES = {
    apartment_new: { id: 'apartment_new', label: 'Квартира в новостройке', multiplier: 1.0 },
    house: { id: 'house', label: 'Частный дом', multiplier: 1.20 },
    arch_landscape: { id: 'arch_landscape', label: 'Дом + архитектура / ландшафт', multiplier: 1.20 }
  };

  var ENGINEERING_LEVELS = {
    standard: { id: 'standard', label: 'Стандарт', multiplier: 1.0 },
    advanced: { id: 'advanced', label: 'Сложная (канальное кондиционирование / вентиляция / умный дом)', multiplier: 1.15 }
  };

  var CURRENT_STAGES = {
    shell: 'Черновая / бетонная коробка',
    construction: 'Идёт строительство / возведение стен',
    planning_purchase: 'Планируем покупку / скоро выдача ключей'
  };

  var PALETTE_TONES = {
    light: 'Светлая воздушная палитра',
    dark: 'Глубокая контрастная палитра',
    warm_neutral: 'Тёплая нейтральная палитра'
  };

  var STYLE_OPTIONS = [
    { id: 'minimalism', label: 'Архитектурный минимализм' },
    { id: 'contemporary', label: 'Современная классика / Contemporary' },
    { id: 'japandi', label: 'Джапанди и природные фактуры' },
    { id: 'neoclassic', label: 'Сдержанная неоклассика' },
    { id: 'quiet_luxury', label: 'Тихая роскошь (Quiet Luxury)' },
    { id: 'industrial', label: 'Мягкий лофт / Бетон и сланец' }
  ];

  var SERVICE_OPTIONS = [
    { id: 'dp', label: 'Дизайн-проект (7 000 ₽/м²)' },
    { id: 'an', label: 'Авторский надзор (55 000–75 000 ₽/мес)' },
    { id: 'kmp', label: 'Комплектация (2 000 ₽/м²)' },
    { id: 'china', label: 'Прямой заказ мебели и света в Китае' },
    { id: 'arch', label: 'Архитектура / ландшафт дома (по запросу)' }
  ];

  var PILLARS = [
    {
      index: '01',
      roman: 'I',
      title: 'В жизни как на 3D',
      short: 'Реализованные объекты совпадают с согласованными рендерами по пропорциям, свету и фактурам.',
      detail: 'Точная спецификация артикулов, выкрасы на объекте и строгий авторский надзор по регламенту.'
    },
    {
      index: '02',
      roman: 'II',
      title: 'Виртуальный 3D-тур 360° до ремонта',
      short: 'Вы гуляете по будущему дому на телефоне или компьютере ещё до первого удара перфоратора.',
      detail: 'Приватные ссылки туров клиентов защищены и не публикуются на сайте. На витрине представлены только публичные демо-кейсы.'
    },
    {
      index: '03',
      roman: 'III',
      title: 'Свои партнёры и производство в Китае',
      short: 'Прямые поставки корпусной и мягкой мебели, света и сантехники с экономией 25–35%.',
      detail: 'Контроль чертежей перед отправкой, проверка материалов на фабриках и прозрачное разделение транзитных сумм и комиссии.'
    },
    {
      index: '04',
      roman: 'IV',
      title: 'Детальные рабочие чертежи + Альбом мебели А4',
      short: 'Строители и мебельщики получают однозначный комплект без «угадайте по картинке».',
      detail: 'Все узлы примыканий, электрика, сценарии света, раскладка плитки и отдельный Альбом индивидуальной мебели формата А4.'
    }
  ];

  // Public demo cases ONLY (zero private client VR links!)
  var DEMO_PORTFOLIO_CASES = [
    {
      id: 'elbrus-park-215',
      code: 'OBJ-01',
      title: 'ЖК «Эльбрус Парк»',
      location: 'г. Нальчик, КБР',
      areaM2: 215,
      type: 'apartment_new',
      typeLabel: 'Квартира в новостройке',
      tier: 'business',
      tierLabel: 'Бизнес',
      year: '2026',
      durationMonths: 9,
      chinaSavedRub: 3870000,
      summary: 'Светлая архитектура с ореховым шпоном, скрытыми дверями, островом из кварцита и единым сценарием тёплого света.',
      palette: ['#E8EAEB', '#2E3B46', '#B68B60', '#FFFFFF'],
      quote: '«На 3D-туре мы заранее увидели, как падает вечерний свет в гостиной — вживую комната ощущается точь-в-точь.»',
      quoteAuthor: 'Публичный демо-кейс (заказчик не указан)',
      a4SheetSpecs: [
        'Кухонный остров · 3 200 × 1 050 × 900 мм · кварцит / орех',
        'Шкаф-витрина · H 2 980 мм · тонированное стекло + LED 2700K',
        'Парящая консоль ТВ · 3 800 × 420 мм · скрытый кабель-канал'
      ],
      slot3d: 'assets/cases/elbrus-park-3d.jpg',
      slotReal: 'assets/cases/elbrus-park-real.jpg',
      isDemoPlaceholder: true,
      sceneKey: 'living'
    },
    {
      id: 'nalchik-residence-320',
      code: 'OBJ-02',
      title: 'Частный дом в р-не Долинск',
      location: 'г. Нальчик, КБР',
      areaM2: 320,
      type: 'house',
      typeLabel: 'Частный дом',
      tier: 'premium',
      tierLabel: 'Премиум',
      year: '2026',
      durationMonths: 14,
      chinaSavedRub: 12288000,
      summary: 'Двусветная гостиная с камином из травертина, лестницей со скрытой подсветкой ступеней и прямым заказом мебели из Фошаня.',
      palette: ['#ECE7DF', '#D8CFC2', '#B2A28D', '#2B2E31'],
      quote: '«Прямой заказ кухни, мягкой мебели и люстр через партнёров студии в Китае сэкономил бюджет и позволил поднять уровень камня.»',
      quoteAuthor: 'Публичный демо-кейс (заказчик не указан)',
      a4SheetSpecs: [
        'Каминный портал · 2 400 × 3 600 мм · натуральный травертин',
        'Лестничный марш · ступень 45 мм · дуб брашированный + LED',
        'Стол на 12 персон · 3 400 × 1 200 мм · массив ореха / бронза'
      ],
      slot3d: 'assets/cases/dolinsk-house-3d.jpg',
      slotReal: 'assets/cases/dolinsk-house-real.jpg',
      isDemoPlaceholder: true,
      sceneKey: 'villa'
    },
    {
      id: 'buona-vista-148',
      code: 'OBJ-03',
      title: 'Панорамная квартира в центре',
      location: 'г. Нальчик, КБР',
      areaM2: 148,
      type: 'apartment_new',
      typeLabel: 'Квартира в новостройке',
      tier: 'comfort_plus',
      tierLabel: 'Комфорт+',
      year: '2025',
      durationMonths: 7,
      chinaSavedRub: 1332000,
      summary: 'Компактная и собранная планировка с мастер-спальней, тихим кабинетом, постирочной и спокойной нейтральной гаммой.',
      palette: ['#F7F5F0', '#EAE5DC', '#C2B29F', '#2C2A27'],
      quote: '«По чертежам строители не задали ни одного лишнего вопроса, а Альбом мебели А4 сразу ушёл в производство.»',
      quoteAuthor: 'Публичный демо-кейс (заказчик не указан)',
      a4SheetSpecs: [
        'Мастер-гардероб · 2 800 × 2 750 мм · ЛДСП Egger / профиль латунь',
        'Рабочий стол кабинета · 1 900 × 650 мм · шпон ясеня',
        'Пенал постирочной · 1 400 × 650 мм · скрытый доступ к узлам'
      ],
      slot3d: 'assets/cases/center-apt-3d.jpg',
      slotReal: 'assets/cases/center-apt-real.jpg',
      isDemoPlaceholder: true,
      sceneKey: 'bedroom'
    }
  ];

  var DEMO_BRIEF_PRESET = {
    client: {
      fullName: 'Каншоев Тимур Муратович',
      phone: '+7 (928) 700-14-28',
      telegram: '@timur_kanshoev',
      email: 't.kanshoev@example.ru'
    },
    object: {
      propertyType: 'apartment_new',
      needArchOrLandscape: false,
      cityOrComplex: 'г. Нальчик, ЖК «Эльбрус Парк», корпус 2, свободная планировка',
      areaM2: 215,
      currentStage: 'shell',
      desiredStart: 'Январь 2027'
    },
    familyAndLifestyle: {
      familyMembers: 'Супруги и двое детей (4 человека)',
      childrenAges: 'Мальчик 9 лет, девочка 5 лет',
      pets: 'Без животных',
      hobbies: 'Семейные ужины, чтение, путешествия, домашний кинотеатр',
      guestsFrequency: 'Раз в 2 недели собираемся расширенной семьёй (8–12 человек)',
      workFromHome: 'Оба супруга работают из дома 2–3 дня в неделю, нужен тихий кабинет'
    },
    functionalZones: {
      bedroomsCount: 3,
      wardrobes: 'Мастер-гардеробная при спальне + отдельная сезонная гардеробная у прихожей',
      homeOffice: 'Изолированный кабинет с рабочим столом на 2 монитора и диваном для гостей',
      laundryRoom: 'Отдельная постирочная со шкафом под сушильную машину, гладильной и хранением химии',
      kitchenLiving: 'Объединённая кухня-гостиная с островом, скрытой рабочей зоной и большим столом на 10 персон',
      bathroomsCount: 3,
      balconyOrTerrace: 'Две утеплённые лоджии: лаунж-зона при гостиной и тихое место для чтения при спальне',
      storageNotes: 'Встроенные шкафы до потолка в коридоре, ниши для чемоданов и пылесоса'
    },
    styleAndAtmosphere: {
      styles: ['minimalism', 'contemporary', 'japandi'],
      paletteTone: 'warm_neutral',
      favoriteMaterials: 'Натуральный дуб, тонированный орех, микроцемент, сланец, тёплая штукатурка, латунь в деталях',
      dislikedMaterialsOrColors: 'Глянцевые фасады, кислотные акценты, избыточная позолота и массивные хрустальные люстры'
    },
    servicesAndBudget: {
      budgetTier: 'business',
      engineeringLevel: 'advanced',
      chinaProcurement: true,
      requestedServices: ['dp', 'an', 'kmp', 'china'],
      additionalNotes: 'Хотим максимально прозрачную смету до начала ремонта и полный виртуальный 3D-тур 360°, чтобы заранее согласовать планировку и свет всей семьёй.'
    }
  };

  function toNumber(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function formatRub(amount) {
    var rounded = Math.round(toNumber(amount, 0));
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function formatNumber(val) {
    var rounded = Math.round(toNumber(val, 0));
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function calculateEstimate(params) {
    var p = params || {};
    var rawArea = toNumber(p.areaM2, 180);
    var isUnder100 = rawArea > 0 && rawArea < RATES.minAreaM2;
    var effectiveArea = Math.max(1, rawArea);
    var tierKey = TIERS[p.budgetTier] ? p.budgetTier : 'business';
    var tier = TIERS[tierKey];

    var propKey = PROPERTY_TYPES[p.propertyType] ? p.propertyType : 'apartment_new';
    var typeMultiplier = PROPERTY_TYPES[propKey].multiplier;

    var engKey = ENGINEERING_LEVELS[p.engineeringLevel] ? p.engineeringLevel : 'standard';
    var engineeringMultiplier = ENGINEERING_LEVELS[engKey].multiplier;

    var reserveRate = toNumber(p.reserveRate, 0.10);
    if (reserveRate !== 0.10 && reserveRate !== 0.15) {
      reserveRate = reserveRate >= 0.125 ? 0.15 : 0.10;
    }

    var anMonthlyRub = toNumber(p.anMonthlyRub, RATES.anDefaultMonthly);
    anMonthlyRub = Math.min(RATES.anMaxMonthly, Math.max(RATES.anMinMonthly, anMonthlyRub));

    var basePerM2 = tier.basePerM2;
    var subtotalBeforeReserve = effectiveArea * (basePerM2 * typeMultiplier * engineeringMultiplier);
    var reserveRub = subtotalBeforeReserve * reserveRate;
    var estimatedRenovationTotalRub = Math.round(subtotalBeforeReserve + reserveRub);

    var chinaSavingsRub = Math.round(effectiveArea * tier.chinaSavingsPerM2 * typeMultiplier);
    var chinaEnabled = p.chinaProcurement !== false;
    var renovationWithChinaRub = chinaEnabled
      ? Math.max(0, estimatedRenovationTotalRub - chinaSavingsRub)
      : estimatedRenovationTotalRub;

    var dpTotalRub = Math.round(effectiveArea * RATES.dpRatePerM2);
    var tranche1 = Math.round(dpTotalRub * 0.40);
    var tranche2 = Math.round(dpTotalRub * 0.30);
    var tranche3 = dpTotalRub - tranche1 - tranche2;

    var kmpTotalRub = Math.round(effectiveArea * RATES.kmpRatePerM2);
    var dpPaybackRatio = dpTotalRub > 0 ? chinaSavingsRub / dpTotalRub : 0;

    var breakdown = tier.items.map(function (item) {
      var adjustedPerM2 = item.perM2 * typeMultiplier * engineeringMultiplier;
      var lineTotal = Math.round(effectiveArea * adjustedPerM2);
      var sharePct = basePerM2 > 0 ? (item.perM2 / basePerM2) * 100 : 0;
      return {
        key: item.key,
        label: item.label,
        basePerM2: item.perM2,
        adjustedPerM2: Math.round(adjustedPerM2),
        totalRub: lineTotal,
        sharePct: sharePct
      };
    });

    var chinaCompare = {
      lightingAndFurnitureLocalRub: Math.round(
        effectiveArea * (tier.items[4].perM2 + tier.items[5].perM2) * typeMultiplier
      ),
      savingsRub: chinaSavingsRub,
      directChinaEstimateRub: Math.round(
        effectiveArea * (tier.items[4].perM2 + tier.items[5].perM2) * typeMultiplier - chinaSavingsRub
      )
    };

    return {
      rawAreaM2: rawArea,
      effectiveAreaM2: effectiveArea,
      isUnder100: isUnder100,
      propertyType: propKey,
      propertyTypeLabel: PROPERTY_TYPES[propKey].label,
      budgetTier: tierKey,
      budgetTierLabel: tier.label,
      engineeringLevel: engKey,
      engineeringLevelLabel: ENGINEERING_LEVELS[engKey].label,
      renovationBasePerM2: basePerM2,
      typeMultiplier: typeMultiplier,
      engineeringMultiplier: engineeringMultiplier,
      reserveRate: reserveRate,
      subtotalBeforeReserveRub: Math.round(subtotalBeforeReserve),
      reserveRub: Math.round(reserveRub),
      estimatedRenovationTotalRub: estimatedRenovationTotalRub,
      chinaSavingsRub: chinaSavingsRub,
      chinaProcurement: chinaEnabled,
      renovationWithChinaRub: renovationWithChinaRub,
      dpRatePerM2: RATES.dpRatePerM2,
      dpTotalRub: dpTotalRub,
      dpStages: {
        tranche1_40: tranche1,
        tranche2_30: tranche2,
        tranche3_30: tranche3
      },
      kmpTotalRub: kmpTotalRub,
      anMonthlyRub: anMonthlyRub,
      dpPaybackRatio: dpPaybackRatio,
      auditRub: Math.max(RATES.auditMinRub, Math.round(effectiveArea * RATES.auditPerM2)),
      breakdown: breakdown,
      chinaCompare: chinaCompare,
      disclaimer: RATES.estimateDisclaimer
    };
  }

  function mapLabels(ids, optionList) {
    var dict = {};
    optionList.forEach(function (opt) { dict[opt.id] = opt.label; });
    return (ids || []).map(function (id) { return dict[id] || id; });
  }

  function buildBriefPayload(formState, sourceVariant) {
    var fs = formState || {};
    var client = fs.client || {};
    var obj = fs.object || {};
    var fam = fs.familyAndLifestyle || {};
    var zones = fs.functionalZones || {};
    var style = fs.styleAndAtmosphere || {};
    var srv = fs.servicesAndBudget || {};

    var variant = ['F1', 'F2', 'F3', 'F4'].indexOf(sourceVariant) >= 0 ? sourceVariant : 'F1';
    var propKey = PROPERTY_TYPES[obj.propertyType] ? obj.propertyType : 'apartment_new';
    var stageKey = CURRENT_STAGES[obj.currentStage] ? obj.currentStage : 'shell';
    var toneKey = PALETTE_TONES[style.paletteTone] ? style.paletteTone : 'warm_neutral';
    var tierKey = TIERS[srv.budgetTier] ? srv.budgetTier : 'business';
    var engKey = ENGINEERING_LEVELS[srv.engineeringLevel] ? srv.engineeringLevel : 'standard';
    var areaM2 = Math.max(1, toNumber(obj.areaM2, 100));
    var under100 = areaM2 < RATES.minAreaM2;

    var est = calculateEstimate({
      areaM2: areaM2,
      propertyType: propKey,
      budgetTier: tierKey,
      engineeringLevel: engKey,
      reserveRate: toNumber(srv.reserveRate, 0.10),
      chinaProcurement: srv.chinaProcurement !== false,
      anMonthlyRub: toNumber(srv.anMonthlyRub, RATES.anDefaultMonthly)
    });

    var stylesArr = Array.isArray(style.styles) ? style.styles.slice() : [];
    var reqServices = Array.isArray(srv.requestedServices) ? srv.requestedServices.slice() : ['dp'];

    return {
      schemaVersion: 'chazi.brief.v1',
      exportedAt: new Date().toISOString(),
      sourceVariant: variant,
      client: {
        fullName: String(client.fullName || '').trim(),
        phone: String(client.phone || '').trim(),
        telegram: String(client.telegram || '').trim(),
        email: String(client.email || '').trim()
      },
      object: {
        propertyType: propKey,
        propertyTypeLabel: PROPERTY_TYPES[propKey].label,
        needArchOrLandscape: Boolean(obj.needArchOrLandscape || propKey === 'arch_landscape'),
        cityOrComplex: String(obj.cityOrComplex || '').trim(),
        areaM2: areaM2,
        under100WarningShown: under100,
        currentStage: stageKey,
        currentStageLabel: CURRENT_STAGES[stageKey],
        desiredStart: String(obj.desiredStart || '').trim()
      },
      familyAndLifestyle: {
        familyMembers: String(fam.familyMembers || '').trim(),
        childrenAges: String(fam.childrenAges || '').trim(),
        pets: String(fam.pets || '').trim(),
        hobbies: String(fam.hobbies || '').trim(),
        guestsFrequency: String(fam.guestsFrequency || '').trim(),
        workFromHome: String(fam.workFromHome || '').trim()
      },
      functionalZones: {
        bedroomsCount: Math.max(0, Math.round(toNumber(zones.bedroomsCount, 0))),
        wardrobes: String(zones.wardrobes || '').trim(),
        homeOffice: String(zones.homeOffice || '').trim(),
        laundryRoom: String(zones.laundryRoom || '').trim(),
        kitchenLiving: String(zones.kitchenLiving || '').trim(),
        bathroomsCount: Math.max(0, Math.round(toNumber(zones.bathroomsCount, 0))),
        balconyOrTerrace: String(zones.balconyOrTerrace || '').trim(),
        storageNotes: String(zones.storageNotes || '').trim()
      },
      styleAndAtmosphere: {
        styles: stylesArr,
        stylesLabels: mapLabels(stylesArr, STYLE_OPTIONS),
        paletteTone: toneKey,
        paletteToneLabel: PALETTE_TONES[toneKey],
        favoriteMaterials: String(style.favoriteMaterials || '').trim(),
        dislikedMaterialsOrColors: String(style.dislikedMaterialsOrColors || '').trim()
      },
      servicesAndBudget: {
        budgetTier: tierKey,
        budgetTierLabel: TIERS[tierKey].label,
        engineeringLevel: engKey,
        chinaProcurement: srv.chinaProcurement !== false,
        requestedServices: reqServices,
        requestedServicesLabels: mapLabels(reqServices, SERVICE_OPTIONS),
        additionalNotes: String(srv.additionalNotes || '').trim()
      },
      estimateSnapshot: {
        dpRatePerM2: est.dpRatePerM2,
        dpTotalRub: est.dpTotalRub,
        dpStages: {
          tranche1_40: est.dpStages.tranche1_40,
          tranche2_30: est.dpStages.tranche2_30,
          tranche3_30: est.dpStages.tranche3_30
        },
        kmpTotalRub: est.kmpTotalRub,
        anMonthlyRub: est.anMonthlyRub,
        renovationBasePerM2: est.renovationBasePerM2,
        typeMultiplier: est.typeMultiplier,
        engineeringMultiplier: est.engineeringMultiplier,
        reserveRate: est.reserveRate,
        chinaSavingsRub: est.chinaSavingsRub,
        estimatedRenovationTotalRub: est.estimatedRenovationTotalRub
      }
    };
  }

  function downloadBriefJson(payload, filename) {
    // Always expose payload on window BEFORE triggering Blob download (required by QA & spec)
    global.__lastExportedBrief = payload;
    var safeName = filename || (
      'chazi-brief-' +
      String(payload.sourceVariant || 'F1').toLowerCase() +
      '-' +
      String(payload.object && payload.object.areaM2 ? payload.object.areaM2 : '0') +
      'm2.json'
    );
    var jsonText = JSON.stringify(payload, null, 2);
    var blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    setTimeout(function () {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 150);
    return { filename: safeName, size: blob.size, payload: payload };
  }

  function cloneDemoPreset() {
    return JSON.parse(JSON.stringify(DEMO_BRIEF_PRESET));
  }

  global.ChaziCore = {
    STUDIO_CONTACTS: STUDIO_CONTACTS,
    RATES: RATES,
    TIER_ORDER: TIER_ORDER,
    TIERS: TIERS,
    PROPERTY_TYPES: PROPERTY_TYPES,
    ENGINEERING_LEVELS: ENGINEERING_LEVELS,
    CURRENT_STAGES: CURRENT_STAGES,
    PALETTE_TONES: PALETTE_TONES,
    STYLE_OPTIONS: STYLE_OPTIONS,
    SERVICE_OPTIONS: SERVICE_OPTIONS,
    PILLARS: PILLARS,
    DEMO_PORTFOLIO_CASES: DEMO_PORTFOLIO_CASES,
    DEMO_BRIEF_PRESET: DEMO_BRIEF_PRESET,
    cloneDemoPreset: cloneDemoPreset,
    formatRub: formatRub,
    formatNumber: formatNumber,
    calculateEstimate: calculateEstimate,
    buildBriefPayload: buildBriefPayload,
    downloadBriefJson: downloadBriefJson
  };
})(typeof window !== 'undefined' ? window : globalThis);
