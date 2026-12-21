/* Кабинет покупателя: рендер из data/order.json + демо-состояния.
   Реальное состояние по умолчанию — partially_ready (9/10, 131 786 ₽).
   Остальные состояния — примеры интерфейса для проверяющего. */
(function () {
  "use strict";

  var FALLBACK = {
    number: "853933",
    currency: "RUB",
    paymentStatus: "unpaid",
    payer: {
      name: "ООО Учебный покупатель",
      inn: "0000000000",
      kpp: "000000000",
      address: "Учебный адрес, дом 0",
      email: "buyer@example.com"
    },
    invoice: { number: "DEMO-853933", url: "materials/invoice-demo.pdf" },
    items: [
      { id: 1, clientName: "Труба НПВХ для наружной канализации SN4 Ду110, 3 м", supplierName: "Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм", supplierSku: "DEMO-001", quantity: 8, unit: "шт.", unitPriceKopecks: 203800, lineTotalKopecks: 1630400, shippingEta: "2–3 рабочих дня после оплаты", status: "matched" },
      { id: 2, clientName: "Труба НПВХ SN4 Ду110, 2 м", supplierName: "Труба ПВХ для наружной канализации DN110 SN4, 2000 мм", supplierSku: "DEMO-002", quantity: 32, unit: "шт.", unitPriceKopecks: 90500, lineTotalKopecks: 2896000, shippingEta: "2–3 рабочих дня после оплаты", status: "matched" },
      { id: 3, clientName: "Отвод DN110 45°", supplierName: "Отвод ПВХ для наружной канализации DN110, 45°", supplierSku: "DEMO-003", quantity: 12, unit: "шт.", unitPriceKopecks: 41000, lineTotalKopecks: 492000, shippingEta: "2–3 рабочих дня после оплаты", status: "matched" },
      { id: 4, clientName: "Отвод DN110 87°", supplierName: "Отвод ПВХ для наружной канализации DN110, 87°", supplierSku: "DEMO-004", quantity: 10, unit: "шт.", unitPriceKopecks: 45500, lineTotalKopecks: 455000, shippingEta: "2–3 рабочих дня после оплаты", status: "matched" },
      { id: 5, clientName: "Тройник DN110 45°", supplierName: "Тройник ПВХ для наружной канализации DN110, 45°", supplierSku: "DEMO-005", quantity: 6, unit: "шт.", unitPriceKopecks: 98000, lineTotalKopecks: 588000, shippingEta: "2–3 рабочих дня после оплаты", status: "matched" },
      { id: 6, clientName: "Муфта DN110", supplierName: "Муфта ПВХ соединительная для наружной канализации DN110", supplierSku: "DEMO-006", quantity: 14, unit: "шт.", unitPriceKopecks: 26500, lineTotalKopecks: 371000, shippingEta: "2–3 рабочих дня после оплаты", status: "matched" },
      { id: 7, clientName: "Заглушка DN110", supplierName: "Заглушка ПВХ для наружной канализации DN110", supplierSku: "DEMO-007", quantity: 8, unit: "шт.", unitPriceKopecks: 19000, lineTotalKopecks: 152000, shippingEta: "2–3 рабочих дня после оплаты", status: "matched" },
      { id: 8, clientName: "Труба DN160, 3 м", supplierName: "Труба ПВХ для наружной канализации DN160 SN4, 3000 мм", supplierSku: "DEMO-008", quantity: 10, unit: "шт.", unitPriceKopecks: 487000, lineTotalKopecks: 4870000, shippingEta: "5–7 рабочих дней после оплаты", status: "matched" },
      { id: 9, clientName: "Клапан обратный DN110", supplierName: "Клапан обратный канализационный DN110", supplierSku: "DEMO-009", quantity: 2, unit: "шт.", unitPriceKopecks: 862100, lineTotalKopecks: 1724200, shippingEta: "5–7 рабочих дней после оплаты", status: "matched" },
      { id: 10, clientName: "Тройник DN160/110 45°", supplierName: null, supplierSku: null, quantity: 4, unit: "шт.", unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null, status: "pending" }
    ]
  };

  /* Условная цена 10-й позиции — только для демо-состояния «Всё подобрано». */
  var DEMO_ITEM_10 = {
    supplierName: "Тройник ПВХ для наружной канализации DN160/110, 45° (пример)",
    supplierSku: "DEMO-010",
    unitPriceKopecks: 145000,
    shippingEta: "5–7 рабочих дней после оплаты"
  };

  var STATES = {
    received: {
      step: 1,
      processingBadge: "Обработка: заявка получена",
      paymentBadge: "Оплата: счёт ещё не сформирован",
      paymentPaid: false,
      title: "Заявка получена — проверяем состав",
      text: "Мы получили вашу заявку на 10 позиций и проверяем состав. Подбор товаров ещё не начался, поэтому цены и счёт пока недоступны. Это нормально: обычно проверка занимает до одного рабочего дня.",
      actionTitle: "Нужно ли ваше действие?",
      actionText: "<strong>Сейчас — нет.</strong> Мы подтвердим получение и начнём подбор. Если в заявке что-то будет непонятно, менеджер напишет вам на buyer@example.com.",
      actionIsNone: true,
      nextSteps: ["Проверим состав заявки и подтвердим получение.", "Начнём подбор аналогов поставщиков по каждой позиции.", "Покажем подобранные товары с ценами и сроками."],
      invoiceReady: false,
      invoiceHint: "Счёт появится после начала подбора.",
      invoiceDesc: "Счёт ещё не сформирован: сначала нужно подобрать товары и определить цены.",
      matchedIds: [],
      totalExplainer: "<strong>Почему итога пока нет.</strong> <span>Цены появятся по мере подбора. Пока ни одна позиция не подобрана, итог не считаем — показывать «0 ₽» было бы вводящим в заблуждение.</span>"
    },
    matching: {
      step: 2,
      processingBadge: "Обработка: подбираем товары",
      paymentBadge: "Оплата: счёт ещё не сформирован",
      paymentPaid: false,
      title: "Подбираем товары: 3 из 10 уже подобрано",
      text: "Менеджер подбирает аналоги поставщиков. Первые три позиции уже подобраны — вы видите их с ценами и сроками. Остальные семь ещё в работе: их предложения появятся здесь по мере готовности.",
      actionTitle: "Нужно ли ваше действие?",
      actionText: "<strong>Сейчас — нет.</strong> Можно уже посмотреть первые предложения, но оплачивать рано: счёт сформируем, когда подберём все позиции.",
      actionIsNone: true,
      nextSteps: ["Подберём оставшиеся 7 позиций.", "Сформируем счёт на все позиции.", "После оплаты начнём отгрузку: 2–7 рабочих дней."],
      invoiceReady: false,
      invoiceHint: "Счёт появится после полного подбора.",
      invoiceDesc: "Счёт ещё не сформирован: подбор продолжается. Пример интерфейса — в реальном сценарии счёт появляется после подбора.",
      matchedIds: [1, 2, 3],
      totalExplainer: "<strong>Почему итог может измениться.</strong> <span>Сейчас в итог входят только 3 подобранные позиции. По мере подбора остальных итог будет расти — финальную сумму покажет итоговый счёт.</span>"
    },
    partially_ready: {
      step: 2,
      processingBadge: "Обработка: подбираем товары",
      paymentBadge: "Оплата: ожидает оплаты",
      paymentPaid: false,
      title: "Подбираем товары: 9 из 10 уже подобрано",
      text: "Мы подобрали аналоги поставщиков для девяти позиций. По последней позиции — «Тройник DN160/110 45°» — подбор ещё идёт: как только найдём подходящий товар, добавим его сюда с ценой и сроком отгрузки.",
      actionTitle: "Нужно ли ваше действие?",
      actionText: "<strong>Сейчас — нет.</strong> Дождитесь подбора последней позиции. Счёт по девяти позициям уже можно скачать, но оплачивать выгоднее после полного подбора — тогда получите один итоговый счёт вместо двух.",
      actionIsNone: true,
      nextSteps: ["Подберём «Тройник DN160/110 45°» и обновим итог.", "Сформируем итоговый счёт на все 10 позиций.", "После оплаты начнём отгрузку: 2–7 рабочих дней в зависимости от позиции."],
      invoiceReady: true,
      invoiceHint: "Счёт DEMO-853933 · учебный, не для оплаты · PDF, 78 КБ",
      invoiceDesc: "Счёт сформирован по девяти подобранным позициям. После подбора последней позиции выпустим итоговый счёт на все 10 позиций.",
      matchedIds: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      totalExplainer: "<strong>Почему итог может измениться.</strong> <span>Сейчас в итог входят только 9 подобранных позиций. Когда подберём последнюю, добавим её цену — и итог вырастет. Если поставщик предложит аналог с другой ценой, сумма по строке тоже может скорректироваться: мы всегда покажем обновлённый итог и новый счёт до оплаты.</span>"
    },
    ready: {
      step: 3,
      processingBadge: "Обработка: предложение готово",
      paymentBadge: "Оплата: ожидает оплаты",
      paymentPaid: false,
      title: "Всё подобрано: предложение готово к оплате",
      text: "Все 10 позиций подобраны: для каждой есть товар поставщика, цена и срок отгрузки. Проверьте предложения и оплатите итоговый счёт — после оплаты начнём собирать заказ.",
      actionTitle: "Нужно ли ваше действие?",
      actionText: "<strong>Да: проверьте позиции и оплатите счёт.</strong> Отгрузка начнётся только после оплаты. Если какой-то товар не подходит, напишите менеджеру до оплаты — подберём замену.",
      actionIsNone: false,
      nextSteps: ["Вы проверяете предложения и оплачиваете счёт.", "Мы резервируем товары и собираем заказ.", "Отгружаем: 2–7 рабочих дней в зависимости от позиции."],
      invoiceReady: true,
      invoiceHint: "Итоговый счёт на все 10 позиций · учебный, не для оплаты",
      invoiceDesc: "Итоговый счёт на все 10 позиций. Цена 10-й позиции в этом демо-состоянии условная (1 450 ₽/шт.) — в реальном сценарии сюда встанет цена подобранного товара.",
      matchedIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      totalExplainer: "<strong>Итог окончательный.</strong> <span>Все позиции подобраны, поэтому итог больше не изменится (если вы не попросите заменить товар). В демо цена 10-й позиции условная — в реальном сценарии итог посчитается по фактической цене.</span>"
    },
    paid: {
      step: 4,
      processingBadge: "Обработка: готовим к отгрузке",
      paymentBadge: "Оплата: оплачено",
      paymentPaid: true,
      title: "Оплачено — готовим заказ к отгрузке",
      text: "Счёт оплачен. Мы резервируем товары и собираем заказ. Срок отгрузки зависит от позиции: большинство — 2–3 рабочих дня, трубы DN160 и клапан — 5–7 рабочих дней.",
      actionTitle: "Нужно ли ваше действие?",
      actionText: "<strong>Нет.</strong> Мы пришлём подтверждение отгрузки и трек-номер, как только заказ будет собран. Счёт ниже можно скачать как копию для бухгалтерии.",
      actionIsNone: true,
      nextSteps: ["Соберём и упакуем заказ.", "Отправим подтверждение отгрузки с датой и трек-номером.", "Доставим по адресу из реквизитов."],
      invoiceReady: true,
      invoiceHint: "Счёт оплачен · копия для бухгалтерии · учебный документ",
      invoiceDesc: "Счёт оплачен. Скачайте копию для бухгалтерии. В учебном прототипе оплата не проходит — это пример интерфейса.",
      matchedIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      totalExplainer: "<strong>Итог окончательный.</strong> <span>Заказ оплачен по итоговому счёту на все 10 позиций. В демо цена 10-й позиции условная (1 450 ₽/шт.).</span>"
    }
  };

  var currentState = "partially_ready";
  var order = null;

  function fmtKopecks(k) {
    if (k === null || k === undefined) return "—";
    var rub = Math.floor(k / 100);
    var kop = k % 100;
    var s = rub.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
    if (kop !== 0) return s + "," + (kop < 10 ? "0" + kop : kop) + "\u00A0₽";
    return s + "\u00A0₽";
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  function buildItems(stateKey) {
    var st = STATES[stateKey];
    return order.items.map(function (it) {
      var matched = st.matchedIds.indexOf(it.id) !== -1;
      if (!matched) {
        return { id: it.id, clientName: it.clientName, supplierName: null, supplierSku: null, quantity: it.quantity, unit: it.unit, unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null, status: "pending" };
      }
      if (it.id === 10 && (stateKey === "ready" || stateKey === "paid")) {
        return { id: 10, clientName: it.clientName, supplierName: DEMO_ITEM_10.supplierName, supplierSku: DEMO_ITEM_10.supplierSku, quantity: it.quantity, unit: it.unit, unitPriceKopecks: DEMO_ITEM_10.unitPriceKopecks, lineTotalKopecks: DEMO_ITEM_10.unitPriceKopecks * it.quantity, shippingEta: DEMO_ITEM_10.shippingEta, status: "matched" };
      }
      return it;
    });
  }

  function render(stateKey) {
    var st = STATES[stateKey];
    var items = buildItems(stateKey);
    var matched = items.filter(function (i) { return i.status === "matched"; });
    var pending = items.filter(function (i) { return i.status === "pending"; });
    var total = matched.reduce(function (a, i) { return a + (i.lineTotalKopecks || 0); }, 0);
    var pct = Math.round((matched.length / items.length) * 100);

    /* Шапка */
    $("processingBadge").textContent = st.processingBadge;
    $("processingBadge").classList.toggle("is-ready", stateKey === "ready" || stateKey === "paid");
    var pb = $("paymentBadge");
    pb.textContent = st.paymentBadge;
    pb.className = "badge badge-payment " + (st.paymentPaid ? "badge-payment-paid" : "badge-payment-unpaid");

    $("totalValue").textContent = matched.length ? fmtKopecks(total) : "—";
    $("totalNote").textContent = matched.length === items.length
      ? "Все " + items.length + " позиций подобрано"
      : "Подобрано " + matched.length + " из " + items.length + " · " + pending.length + " ожидает подбора и в итог не входит";

    /* Статус */
    $("statusTitle").textContent = st.title;
    $("statusText").textContent = st.text;
    $("progressLabel").textContent = "Подобрано " + matched.length + " из " + items.length + " позиций";
    $("progressPct").textContent = pct + "%";
    $("progressFill").style.width = pct + "%";
    $("progressBar").setAttribute("aria-valuenow", String(matched.length));

    var steps = $("stepper").children;
    for (var i = 0; i < steps.length; i++) {
      var n = i + 1;
      steps[i].className = "step" + (n < st.step ? " is-done" : n === st.step ? " is-current" : "");
      steps[i].removeAttribute("aria-current");
      if (n === st.step) steps[i].setAttribute("aria-current", "step");
      var dot = steps[i].querySelector(".step-dot");
      dot.textContent = n < st.step ? "✓" : String(n);
    }

    $("actionText").innerHTML = st.actionText;
    $("actionCallout").classList.toggle("is-none", !!st.actionIsNone);
    $("nextSteps").innerHTML = st.nextSteps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");

    /* Счёт */
    var dl = $("downloadBtn"), dl2 = $("invoiceDownloadBtn"), op = $("openBtn");
    [dl, dl2].forEach(function (b) {
      b.classList.toggle("is-disabled", !st.invoiceReady);
      b.setAttribute("aria-disabled", st.invoiceReady ? "false" : "true");
      b.textContent = st.invoiceReady ? (b === dl ? "Скачать счёт PDF" : "Скачать счёт (PDF)") : "Счёт ещё не сформирован";
    });
    op.classList.toggle("is-disabled", !st.invoiceReady);
    $("invoiceHint").textContent = st.invoiceHint;
    $("invoiceDesc").textContent = st.invoiceDesc;
    $("invoiceAmount").textContent = matched.length ? fmtKopecks(total) : "—";
    $("invoicePayStatus").textContent = st.paymentPaid ? "Оплачено" : (st.invoiceReady ? "Ожидает оплаты" : "Не сформирован");

    /* Сводка */
    $("sumMatched").textContent = matched.length + " " + plural(matched.length, ["позиция", "позиции", "позиций"]);
    $("sumPending").textContent = pending.length ? pending.length + " " + plural(pending.length, ["позиция", "позиции", "позиций"]) : "Нет";
    $("sumEta").textContent = matched.length ? "2–7 раб. дней после оплаты" : "—";

    /* Таблица */
    var body = $("positionsBody");
    body.innerHTML = items.map(function (it) {
      if (it.status === "matched") {
        return "<tr>" +
          '<td class="pos-num">' + it.id + "</td>" +
          '<td><span class="pos-client">' + esc(it.clientName) + "</span>" +
          '<span class="pos-supplier"><span class="pos-arrow">→</span>' + esc(it.supplierName) + "</span>" +
          '<span class="pos-sku">Артикул поставщика: ' + esc(it.supplierSku) + "</span></td>" +
          '<td class="num">' + it.quantity + " " + esc(it.unit) + "</td>" +
          '<td class="num">' + fmtKopecks(it.unitPriceKopecks) + "</td>" +
          '<td class="num"><strong>' + fmtKopecks(it.lineTotalKopecks) + "</strong></td>" +
          '<td class="cell-eta">' + esc(it.shippingEta) + "</td>" +
          '<td><span class="badge badge-matched">Подобрано</span></td></tr>';
      }
      return '<tr class="row-pending">' +
        '<td class="pos-num">' + it.id + "</td>" +
        '<td><span class="pos-client">' + esc(it.clientName) + "</span>" +
        '<span class="pos-pending-text">Предложение ещё готовится</span>' +
        '<span class="pos-pending-sub">Подберём аналог и покажем его здесь с ценой и сроком отгрузки.</span></td>' +
        '<td class="num">' + it.quantity + " " + esc(it.unit) + "</td>" +
        '<td class="num cell-dash">—</td>' +
        '<td class="num cell-dash">—</td>' +
        '<td class="cell-eta cell-dash">—</td>' +
        '<td><span class="badge badge-pending">Ожидает подбора</span></td></tr>';
    }).join("");

    $("tfootLabel").textContent = matched.length ? "Итого по подобранным позициям (" + matched.length + ")" : "Итого по подобранным позициям";
    $("tfootTotal").textContent = matched.length ? fmtKopecks(total) : "—";
    $("tfootNote").textContent = pending.length
      ? pending.length + " " + plural(pending.length, ["позиция", "позиции", "позиций"]) + " ожидает подбора — в итог не входит"
      : "Все позиции учтены в итоге";
    $("totalExplainer").innerHTML = st.totalExplainer;

    /* Реквизиты */
    var p = order.payer;
    $("requisites").innerHTML =
      row("Наименование", p.name) + row("ИНН", p.inn) + row("КПП", p.kpp) +
      row("Адрес", p.address) + row("Email", p.email);

    /* Демо-кнопки */
    var btns = document.querySelectorAll(".demo-btn");
    for (var j = 0; j < btns.length; j++) {
      var active = btns[j].getAttribute("data-state") === stateKey;
      btns[j].classList.toggle("is-active", active);
      btns[j].setAttribute("aria-pressed", active ? "true" : "false");
    }
    try { history.replaceState(null, "", "#" + stateKey); } catch (e) {}
  }

  function row(k, v) { return "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>"; }
  function plural(n, forms) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  function init() {
    var hash = (location.hash || "").replace("#", "");
    if (STATES[hash]) currentState = hash;
    document.querySelectorAll(".demo-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        currentState = b.getAttribute("data-state");
        render(currentState);
      });
    });
    fetch("data/order.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("bad status"); return r.json(); })
      .catch(function () { return FALLBACK; })
      .then(function (data) {
        order = data;
        /* Ссылки на счёт из данных (страховка, если файл переедет) */
        var url = (data.invoice && data.invoice.url) || "materials/invoice-demo.pdf";
        ["downloadBtn", "invoiceDownloadBtn", "openBtn"].forEach(function (id) { $(id).setAttribute("href", url); });
        render(currentState);
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
