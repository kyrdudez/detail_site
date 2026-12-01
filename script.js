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

    // Имя пользователя в Telegram БЕЗ «@» (ЗАГЛУШКА — заменить на настоящее).
    telegram: "your_telegram",

    // Цены «от …» в рублях для каждой услуги.
    prices: {
      ceramic: 10000,
      film: 20000,
      tint: 5000,
      "headlight-film": 4000,
      windshield: 15000
    },

    // Как отправлять заявку:
    //  "telegram-link" — ЗАГЛУШКА без сервера. Текст заявки копируется в буфер
    //                    обмена и открывается чат в Telegram с уже вписанным
    //                    текстом; клиенту остаётся нажать «Отправить».
    //  "endpoint"      — когда появится сервер. Форма отправляет JSON
    //                    { name, phone, car, service, comment } методом POST
    //                    на адрес endpoint, а сервер пересылает его боту (см. README).
    form: {
      mode: "telegram-link",
      endpoint: "" // например: "https://ваш-домен.ru/api/lead"
    },

    // Один объект на проект или подборку. Индексы в services определяют, какие фото видны в услуге.
    portfolio: [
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
          { src: "img/portfolio/biled/beam-adjustment.webp", caption: "Проверка светового пучка в боксе" }
        ],
        services: {
          biled: { text: "Замена линз и настройка света", photos: [0, 1, 2, 5] },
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
    const tgUrl = "https://t.me/" + SITE.telegram;
    $$("[data-tg-link]").forEach((el) => { el.href = tgUrl; });
    $$("[data-tg-handle]").forEach((el) => { el.textContent = "@" + SITE.telegram; });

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
  function showPage() {
    const route = currentRoute();
    const pages = $$(".page");

    // Ищем страницу с таким адресом; если её нет — показываем главную.
    const target = pages.find((p) => p.dataset.page === route) || pages.find((p) => p.dataset.page === "/");
    pages.forEach((p) => p.classList.toggle("is-active", p === target));

    // Заголовок вкладки: «Керамическое покрытие — НАЗВАНИЕ».
    document.title = target.dataset.title + " — " + SITE.name;

    // Подсветка активного пункта меню.
    $$("[data-route]").forEach((a) => a.classList.toggle("is-active", a.dataset.route === route));
    // Кнопка «Услуги» подсвечивается на любой странице услуги.
    $("#services-toggle").classList.toggle("is-active", route.startsWith("/uslugi/"));

    // После перехода закрываем меню и поднимаемся к началу страницы.
    closeMenus();
    window.scrollTo({ top: 0, behavior: "instant" });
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
    photoCaption.textContent = count > 1 ? (photoIndex + 1) + " из " + count + " · " + photo.caption : photo.caption;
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
      });
    });
  }


  /* ======================================================================
     6. Форма заявки
     ====================================================================== */
  const form = $("#order-form");
  const statusEl = $("#form-status");

  // Показывает сообщение под формой; type — "ok" или "err".
  function setStatus(text, type) {
    statusEl.textContent = text;
    statusEl.className = "form__status form__full" + (type ? " " + type : "");
  }

  // Проверяет обязательные поля. Возвращает данные формы или null при ошибке.
  function validate() {
    const data = Object.fromEntries(new FormData(form));
    let ok = true;

    // Отмечаем пустые обязательные поля.
    ["name", "phone", "car", "service"].forEach((field) => {
      const empty = !String(data[field] || "").trim();
      form.elements[field].closest(".field").classList.toggle("is-invalid", empty);
      if (empty) ok = false;
    });

    // В телефоне должно быть не меньше 10 цифр (скобки, пробелы и дефисы не считаются).
    const digits = String(data.phone || "").replace(/\D/g, "");
    if (data.phone && digits.length < 10) {
      form.elements.phone.closest(".field").classList.add("is-invalid");
      setStatus("Проверьте номер телефона.", "err");
      return null;
    }

    if (!ok) {
      setStatus("Заполните, пожалуйста, обязательные поля.", "err");
      return null;
    }
    return data;
  }

  // Собирает текст заявки для сообщения в Telegram.
  function buildMessage(data) {
    return [
      "Заявка с сайта " + SITE.name,
      "Имя: " + data.name.trim(),
      "Телефон: " + data.phone.trim(),
      "Автомобиль: " + data.car.trim(),
      "Услуга: " + SERVICE_NAMES[data.service],
      data.comment && data.comment.trim() ? "Комментарий: " + data.comment.trim() : ""
    ].filter(Boolean).join("\n");
  }

  // ЗАГЛУШКА (без сервера): копируем текст и открываем чат Telegram.
  // Параметр ?text= вписывает текст в поле сообщения (в новых версиях Telegram);
  // если он не сработает, текст уже лежит в буфере обмена — его можно вставить.
  async function sendViaTelegramLink(text) {
    try { await navigator.clipboard.writeText(text); } catch (e) { /* буфер недоступен — не страшно */ }
    const url = "https://t.me/" + SITE.telegram + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
    setStatus("Открываем Telegram. Текст заявки скопирован — если поле пустое, вставьте его и отправьте.", "ok");
  }

  // РАБОЧИЙ ВАРИАНТ (когда будет сервер): отправка JSON на свой адрес.
  async function sendViaEndpoint(data) {
    const response = await fetch(SITE.form.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, serviceName: SERVICE_NAMES[data.service], text: buildMessage(data) })
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    setStatus("Спасибо! Заявка отправлена, мы скоро свяжемся с вами.", "ok");
    form.reset();
  }

  // Прокручивает к форме и, если передан ключ услуги, выбирает её в списке.
  function openOrder(serviceKey) {
    closeMenus();
    if (serviceKey) form.elements.service.value = serviceKey;
    $("#order").scrollIntoView({ behavior: "smooth" });
    // Ставим курсор в первое поле, не дёргая прокрутку повторно.
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), 500);
  }

  function initForm() {
    // Все кнопки «Оставить заявку» / «Записаться» с атрибутом data-order.
    // Значение атрибута (если есть) — ключ услуги для автозаполнения.
    $$("[data-order]").forEach((btn) => {
      btn.addEventListener("click", () => openOrder(btn.dataset.order));
    });

    // Убираем красную рамку, как только пользователь начал исправлять поле.
    form.addEventListener("input", (e) => {
      const field = e.target.closest(".field");
      if (field) field.classList.remove("is-invalid");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault(); // не перезагружаем страницу
      const data = validate();
      if (!data) return;

      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        if (SITE.form.mode === "endpoint" && SITE.form.endpoint) {
          await sendViaEndpoint(data);
        } else {
          await sendViaTelegramLink(buildMessage(data));
        }
      } catch (err) {
        console.error(err);
        setStatus("Не удалось отправить заявку. Напишите нам в Telegram: @" + SITE.telegram, "err");
      } finally {
        button.disabled = false;
      }
    });
  }


  /* ======================================================================
     7. Запуск
     ====================================================================== */
  applySettings();
  initMenu();
  initPortfolio();
  initForm();
  showPage();                                   // показываем страницу по текущему адресу
  window.addEventListener("hashchange", showPage); // и при каждой смене адреса
})();
