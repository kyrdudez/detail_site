/* ==========================================================================
   script.js — вся логика сайта.

   Разделы:
     1. НАСТРОЙКИ — название, Telegram, цены, портфолио, отправка формы.
                    Обычно менять нужно только этот раздел.
     2. Подстановка настроек в страницу (название, цены, ссылки)
     3. Маршрутизация: показ нужной «страницы» по адресу после #
     4. Меню: выпадающий список «Услуги» и мобильное меню
     5. Портфолио: вывод фото или плиток-заглушек, фильтры
     6. Форма заявки: проверка полей и отправка в Telegram
     7. Запуск
   ========================================================================== */

/* Строгий режим и обёртка-функция: переменные не попадают в глобальную область */
(function () {
  "use strict";

  /* ======================================================================
     1. НАСТРОЙКИ
     ====================================================================== */
  const SITE = {
    // Название компании — подставится в подвал и заголовок вкладки.
    name: "DeMaks",
    city: "Казань",

    telegramUrl: "https://t.me/+79600348886",

    // Цены «от …» в рублях для каждой услуги.
    prices: {
      ceramic: 10000,
      film: 20000,
      tint: 5000,
      "headlight-film": 4000,
      windshield: 15000
    },

    // Один объект на проект или подборку. Индексы в services определяют, какие фото видны в услуге.
    portfolio: [
      {
        title: "VOLGA",
        photos: [
          { src: "img/portfolio/volga-front.webp", caption: "Белая VOLGA в студии, вид спереди" },
          { src: "img/portfolio/volga-film-process.webp", caption: "Нанесение защитной плёнки на капот VOLGA" },
          { src: "img/portfolio/volga-hood.webp", caption: "Капот VOLGA после оклейки" }
        ],
        services: { film: { text: "Бронирование капота полиуретановой плёнкой", photos: [0, 1, 2] } }
      },
      {
        title: "Белый Mercedes-Benz",
        photos: [
          { src: "img/portfolio/mercedes-front.webp", caption: "Белый Mercedes-Benz, вид спереди" },
          { src: "img/portfolio/mercedes-side.webp", caption: "Mercedes-Benz, вид в три четверти" }
        ],
        services: {
          polish: { text: "Полировка кузова", photos: [0, 1] },
          ceramic: { text: "Керамическое покрытие кузова", photos: [0, 1] }
        }
      },
      {
        title: "Красный Chery",
        photos: [
          { src: "img/portfolio/chery-film.webp", caption: "Красный Chery после оклейки плёнкой" }
        ],
        services: {
          film: { text: "Оклейка полиуретановой плёнкой", photos: [0] }
        }
      },
      {
        title: "Белый BMW",
        photos: [
          { src: "img/portfolio/bmw-film-front.webp", caption: "Белый BMW после оклейки плёнкой" }
        ],
        services: {
          film: { text: "Оклейка полиуретановой плёнкой", photos: [0] }
        }
      },
      {
        title: "Серый Volkswagen",
        photos: [
          { src: "img/portfolio/vw-film-front.webp", caption: "Volkswagen, вид спереди" },
          { src: "img/portfolio/vw-film-side.webp", caption: "Volkswagen, вид в три четверти" }
        ],
        services: {
          film: { text: "Оклейка полиуретановой плёнкой", photos: [0, 1] }
        }
      },
      {
        title: "Тонировка боковых стёкол",
        photos: [
          { src: "img/portfolio/tint-side.webp", caption: "Боковые стёкла автомобиля после тонировки" },
          { src: "img/portfolio/tint-mirror.webp", caption: "Вид на стёкла со стороны зеркала" }
        ],
        services: { tint: { text: "Вид сбоку и со стороны зеркала", photos: [0, 1] } }
      },
      {
        title: "Toyota Camry",
        photos: [
          { src: "img/portfolio/camry-rear.webp", caption: "Чёрная Toyota Camry с тонированным задним стеклом" }
        ],
        services: { tint: { text: "Тонировка заднего стекла", photos: [0] } }
      },
      {
        title: "BMW",
        photos: [
          { src: "img/portfolio/bmw-hood.webp", caption: "Капот BMW после полировки и нанесения керамики" },
          { src: "img/portfolio/bmw-side.webp", caption: "BMW в студии, вид сбоку" }
        ],
        services: {
          polish: { text: "Полировка кузова", photos: [0, 1] },
          ceramic: { text: "Керамическое покрытие кузова", photos: [0, 1] }
        }
      },
      {
        title: "TENET",
        photos: [
          { src: "img/portfolio/tenet-front.webp", caption: "Общий вид автомобиля" },
          { src: "img/portfolio/tenet-hood.webp", caption: "Капот крупным планом" },
          { src: "img/portfolio/tenet-headlight-detail.webp", caption: "Фара крупным планом" }
        ],
        services: {
          film: { text: "Бронирование плёнкой зон риска", photos: [0, 1, 2] },
          "headlight-film": { text: "Бронирование фар", photos: [2] }
        }
      },
      {
        title: "Установка Aozoom A10",
        photos: [
          { src: "img/portfolio/biled/aozoom-headlight.webp", caption: "Фара крупным планом" },
          { src: "img/portfolio/biled/aozoom-second-angle.webp", caption: "Фара с другого ракурса" }
        ],
        services: {
          biled: { text: "Выполнили установку светодиодных Bi-LED-модулей Aozoom A10", photos: [0, 1] }
        }
      },
      {
        title: "Другие работы по фарам",
        photos: [
          { src: "img/portfolio/biled/lens-and-beam.webp", caption: "Фара крупным планом и свет на дороге" },
          { src: "img/portfolio/biled/volkswagen.webp", caption: "Замена линз на Volkswagen" },
          { src: "img/portfolio/biled/lens-installation.webp", caption: "Световой модуль в разобранной фаре" },
          { src: "img/portfolio/biled/headlight-comparison.webp", caption: "Два кадра фары крупным планом" },
          { src: "img/portfolio/biled/headlight-film-process.webp", caption: "Нанесение защитной плёнки на фару" },
          { src: "img/portfolio/biled/beam-adjustment.webp", caption: "Проверка светового пучка в боксе" },
          { src: "img/portfolio/biled/lens-workbench.webp", caption: "Фара с линзой на рабочем столе" },
          { src: "img/portfolio/biled/lens-before-after.webp", caption: "Сравнение фары до и после замены линзы" },
          { src: "img/portfolio/biled/lens-cutoff.webp", caption: "Светотеневая граница на стене" }
        ],
        services: {
          biled: { text: "Замена линз и настройка света", photos: [0, 1, 2, 5, 6, 7, 8] },
          "headlight-film": { text: "Бронирование фар", photos: [3, 4] }
        }
      }
    ]
  };

  // Названия услуг для подписей в галерее и заявок.
  const SERVICE_NAMES = {
    polish: "Полировка",
    film: "Оклейка полиуретановой плёнкой",
    ceramic: "Керамика",
    soundproofing: "Шумоизоляция",
    biled: "Замена линз в фарах",
    tint: "Тонировка",
    optics: "Затемнение оптики",
    "headlight-film": "Бронирование фар",
    windshield: "Бронирование лобового стекла",
    other: "Другое / не знаю"
  };


  /* ======================================================================
     Вспомогательные функции
     ====================================================================== */

  // Короткие записи для поиска элементов на странице.
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Форматирует число как цену: 40000 → «от 40 000 ₽».
  function formatPrice(value) {
    return "от " + Number(value).toLocaleString("ru-RU") + " ₽";
  }

  // Экранирует текст перед вставкой в HTML, чтобы подписи из настроек
  // не могли сломать разметку.
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }


  /* ======================================================================
     2. Подстановка настроек в страницу
     ====================================================================== */
  function applySettings() {
    // Название компании и город во всех местах с атрибутами data-brand / data-city.
    $$("[data-brand]").forEach((el) => { el.textContent = SITE.name; });
    $$("[data-city]").forEach((el) => { el.textContent = SITE.city; });

    // Цены: <span data-price="film"> → «от 20 000 ₽».
    $$("[data-price]").forEach((el) => {
      const price = SITE.prices[el.dataset.price];
      if (price) el.textContent = formatPrice(price);
    });

    // Ссылки и подписи Telegram.
    const tgUrl = SITE.telegramUrl;
    $$("[data-tg-link]").forEach((el) => { el.href = tgUrl; });
    $$("[data-tg-handle]").forEach((el) => { el.textContent = "Telegram"; });

    // Текущий год в подвале.
    $("#year").textContent = new Date().getFullYear();
  }


  /* ======================================================================
     3. Маршрутизация
     Адрес страницы хранится после «#»: #/uslugi/plenka, #/raboty и т.д.
     Так у каждой страницы свой адрес, ссылки можно сохранять и пересылать,
     а кнопки «назад/вперёд» в браузере работают без сервера.
     ====================================================================== */

  // Возвращает путь из адреса: «#/raboty» → «/raboty». Пустой адрес — главная.
  function currentRoute() {
    const path = location.hash.replace(/^#/, "");
    return path.startsWith("/") ? path : "/";
  }

  // Показывает страницу, соответствующую текущему адресу.
  const homeTitle = document.title;
  const mobileLayout = window.matchMedia("(max-width: 860px)");
  function resetMobilePosition() {
    window.scrollTo({ left: 0, top: 0, behavior: "instant" });
  }
  function showPage() {
    const route = currentRoute();
    const pages = $$(".page");

    // Ищем страницу с таким адресом; если её нет — показываем главную.
    const target = pages.find((p) => p.dataset.page === route) || pages.find((p) => p.dataset.page === "/");
    pages.forEach((p) => p.classList.toggle("is-active", p === target));

    // Заголовок вкладки: «Керамическое покрытие — НАЗВАНИЕ».
    document.title = target.dataset.page === "/" ? homeTitle : target.dataset.title + " — " + SITE.name;

    // Подсветка активного пункта меню.
    $$("[data-route]").forEach((a) => a.classList.toggle("is-active", a.dataset.route === route));
    // Кнопка «Услуги» подсвечивается на любой странице услуги.
    $("#services-toggle").classList.toggle("is-active", route.startsWith("/uslugi/"));

    // После перехода закрываем меню и поднимаемся к началу страницы.
    closeMenus();
    if (mobileLayout.matches) {
      resetMobilePosition();
      requestAnimationFrame(resetMobilePosition);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }


  /* ======================================================================
     4. Меню
     ====================================================================== */
  const servicesMenu = $("#services-menu");
  const servicesToggle = $("#services-toggle");
  $("#compare-film").addEventListener("click", () => {
    const heading = $("#home-packages");
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  });

  const burger = $("#burger");

  // Закрывает выпадающий список и мобильное меню.
  function closeMenus() {
    servicesMenu.classList.remove("is-open");
    servicesToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
  }

  function initMenu() {
    // «Услуги»: на десктопе список открывается и при наведении (это делает CSS),
    // а нажатие нужно для телефонов и для управления с клавиатуры.
    servicesToggle.addEventListener("click", (e) => {
      e.stopPropagation(); // чтобы клик не дошёл до document и не закрыл меню сразу
      const open = servicesMenu.classList.toggle("is-open");
      servicesToggle.setAttribute("aria-expanded", String(open));
    });

    // Бургер: открывает и закрывает мобильное меню.
    burger.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", String(open));
    });

    $("#nav").addEventListener("click", (event) => {
      if (event.target.closest("a, [data-order]")) closeMenus();
    });
    window.matchMedia("(max-width: 860px)").addEventListener("change", closeMenus);

    // Клик мимо выпадающего списка закрывает его.
    document.addEventListener("click", (e) => {
      if (!servicesMenu.contains(e.target)) {
        servicesMenu.classList.remove("is-open");
        servicesToggle.setAttribute("aria-expanded", "false");
      }
    });

    // Клавиша Esc закрывает все меню.
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenus(); });
  }


  /* ======================================================================
     5. Портфолио
     ====================================================================== */

  // Иконка автомобиля для плиток-заглушек.
  const CAR_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
    '<path d="M3 13l2-5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5v4a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1z"/>' +
    '<path d="M3 13h18"/></svg>';

  function getTiles(key) {
    const cases = SITE.portfolio.filter((work) => key === "all" || work.services[key]);
    const tiles = cases.map((work) => {
      if (key === "all") {
        return { title: work.title, photos: work.photos, text: Object.values(work.services).map((entry) => entry.text).join(" · ") };
      }
      const service = work.services[key];
      return { title: work.title, photos: service.photos.map((index) => work.photos[index]), text: service.text };
    });
    if (tiles.length) return tiles;
    return [{ placeholder: true, service: key }];
  }

  function tileHtml(tile, index) {
    if (tile.placeholder) {
      const label = tile.service === "all" ? "Наши работы" : SERVICE_NAMES[tile.service];
      return '<figure class="tile tile--ph">' + CAR_ICON +
        '<figcaption class="tile__cap"><b>' + label + '</b><span>Фотографии пока не добавлены</span></figcaption></figure>';
    }

    const count = tile.photos.length;
    const photoLabel = count === 1 ? "Открыть фото" : count + " фото";
    return '<button type="button" class="tile tile--case" data-photo-case="' + index + '" aria-haspopup="dialog">' +
      '<img src="' + escapeHtml(tile.photos[0].src) + '" alt="" loading="lazy">' +
      '<span class="tile__cap"><b>' + escapeHtml(tile.title) + '</b>' +
      '<span>' + escapeHtml(tile.text) + '</span><span>' + photoLabel + '</span></span></button>';
  }

  const photoViewer = $("#photo-viewer");
  const photoImage = $(".photo-viewer__image", photoViewer);
  const photoCaption = $(".photo-viewer__caption", photoViewer);
  const photoControls = $(".photo-viewer__controls", photoViewer);
  let currentWork;
  let photoIndex = 0;
  let touchStart;

  function showPhoto(index) {
    const count = currentWork.photos.length;
    photoIndex = (index + count) % count;
    const photo = currentWork.photos[photoIndex];
    photoImage.src = photo.src;
    photoImage.alt = currentWork.title + " — " + photo.caption;
    photoCaption.hidden = count < 2;
    photoCaption.textContent = count > 1 ? (photoIndex + 1) + " из " + count : "";
  }

  function renderGallery(container, key) {
    const limit = Number(container.dataset.limit) || Infinity;
    const tiles = getTiles(key).slice(0, limit);
    container.innerHTML = tiles.map(tileHtml).join("");
    $$("[data-photo-case]", container).forEach((button) => {
      button.addEventListener("click", () => {
        currentWork = tiles[Number(button.dataset.photoCase)];
        $("#photo-title").textContent = currentWork.title;
        photoControls.hidden = currentWork.photos.length < 2;
        showPhoto(0);
        photoViewer.showModal();
      });
    });
  }

  function initPortfolio() {
    $("[data-photo-close]", photoViewer).addEventListener("click", () => photoViewer.close());
    $("[data-photo-prev]", photoViewer).addEventListener("click", () => showPhoto(photoIndex - 1));
    $("[data-photo-next]", photoViewer).addEventListener("click", () => showPhoto(photoIndex + 1));
    photoViewer.addEventListener("click", (event) => {
      if (event.target !== photoViewer) return;
      const bounds = photoViewer.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) photoViewer.close();
    });
    photoViewer.addEventListener("keydown", (event) => {
      if (photoControls.hidden) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showPhoto(photoIndex + (event.key === "ArrowRight" ? 1 : -1));
      }
    });
    photoImage.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" && event.isPrimary && !photoControls.hidden) {
        touchStart = { x: event.clientX, y: event.clientY };
      }
    });
    photoImage.addEventListener("pointerup", (event) => {
      if (event.pointerType !== "touch" || !event.isPrimary || !touchStart) return;
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      touchStart = undefined;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) showPhoto(photoIndex + (dx < 0 ? 1 : -1));
    });
    photoImage.addEventListener("pointercancel", () => { touchStart = undefined; });
    photoViewer.addEventListener("close", () => { touchStart = undefined; });

    // Все галереи на страницах: ключ услуги берётся из data-gallery.
    $$("[data-gallery]").forEach((el) => renderGallery(el, el.dataset.gallery));

    // Фильтры на странице «Наши работы».
    const worksGallery = $("#works-gallery");
    const filters = $$("#filters .filter");
    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        filters.forEach((filter) => {
          const active = filter === btn;
          filter.classList.toggle("is-active", active);
          filter.setAttribute("aria-pressed", String(active));
        });
        renderGallery(worksGallery, btn.dataset.filter);
        if (mobileLayout.matches) worksGallery.scrollIntoView({ block: "start" });
      });
    });
  }


  /* ======================================================================
     6. Форма заявки
     ====================================================================== */
  function initContactButtons() {
    const heading = $("#order-title");
    $$("[data-order]").forEach((button) => {
      button.addEventListener("click", () => {
        closeMenus();
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: mobileLayout.matches ? "start" : "center" });
      });
    });
  }

  /* ======================================================================
     7. Запуск
     ====================================================================== */
  const header = $(".header");
  function syncMobileHeader() {
    if (!mobileLayout.matches || window.scrollY < 8) header.classList.remove("is-compact");
    else if (window.scrollY > 60) header.classList.add("is-compact");
  }
  function configureMobileNavigation() {
    history.scrollRestoration = mobileLayout.matches ? "manual" : "auto";
    syncMobileHeader();
  }
  configureMobileNavigation();
  mobileLayout.addEventListener("change", configureMobileNavigation);
  window.addEventListener("scroll", syncMobileHeader, { passive: true });
  document.addEventListener("click", (event) => {
    if (!mobileLayout.matches) return;
    const link = event.target.closest('a[href^="#/"]');
    if (link && link.hash.slice(1) === currentRoute()) {
      event.preventDefault();
      closeMenus();
      resetMobilePosition();
    }
  });
  applySettings();
  initMenu();
  initPortfolio();
  initContactButtons();
  showPage();                                   // показываем страницу по текущему адресу
  window.addEventListener("hashchange", showPage); // и при каждой смене адреса
})();
