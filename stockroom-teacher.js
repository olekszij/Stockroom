"use strict";

function stockroomTeacherPage(lessonId, state) {
  const parts = stockroomTeacherParts[lessonId];
  const saved = state.teacherPages?.[lessonId];
  return parts && Number.isInteger(saved) && saved >= 0 && saved < parts.length + 2 ? saved : 0;
}

function stockroomTeacherTerms(terms) {
  return `<div class="teacher-terms" aria-label="Термины этого шага">${terms.map(([label, definition]) => `
    <details><summary>${warehouseHTML(label)}</summary><p>${warehouseHTML(definition)}</p></details>
  `).join("")}</div>`;
}

function renderStockroomTeacherQuiz(lesson, state) {
  const answer = state.answeredQuestions[lesson.id];
  return `
    <fieldset class="teacher-quiz">
      <legend>${warehouseHTML(lesson.question)}</legend>
      ${lesson.options.map((option, index) => `<label class="quiz-option-label${answer?.selectedIndex === index ? " selected" : ""}">
        <input type="radio" id="teacher-quiz-${lesson.id}-${index}" name="quiz-${lesson.id}" value="${index}" data-action="select-quiz-option" data-lesson-id="${lesson.id}" ${answer?.selectedIndex === index ? "checked" : ""}>
        <span>${warehouseHTML(option)}</span>
      </label>`).join("")}
    </fieldset>
    ${answer ? `<div class="teacher-feedback ${answer.isCorrect ? "correct" : "incorrect"}" role="status">
      <strong>${answer.isCorrect ? "Верно" : "Посмотрите на это ещё раз"}</strong>
      <p>${warehouseHTML(lesson.feedback?.[answer.selectedIndex] || lesson.explanation)}</p>
    </div>` : ""}`;
}

function stockroomTeacherPracticeSteps(lessonId) {
  return `<ol class="teacher-practice-steps">${stockroomTeacherPractice[lessonId].map(([action, why, result]) => `
    <li><strong>${warehouseHTML(action)}</strong>
      <p>${warehouseHTML(why)}</p>
      <p class="teacher-result"><strong>На экране</strong> ${warehouseHTML(result)}</p>
    </li>`).join("")}</ol>`;
}

function renderStockroomTeacherLesson(lesson, state) {
  const id = lesson.id;
  const parts = stockroomTeacherParts[id];
  const page = stockroomTeacherPage(id, state);
  const names = [...parts.map(part => part.title), "Попробуйте на складе", "Проверьте себя"];
  const part = parts[page];
  const controls = (index, label, style) => `<button type="button" class="btn btn-${style} btn-sm" data-action="teacher-page"
    data-lesson-id="${id}" data-page="${index}">${label}</button>`;
  const step = part ? `
    <p class="teacher-explanation">${warehouseHTML(part.explanation)}</p>
    <div class="teacher-example"><strong>На нашем складе</strong><p>${warehouseHTML(part.example)}</p></div>
    ${stockroomTeacherTerms(part.terms)}
    <details class="teacher-question">
      <summary>${warehouseHTML(part.question)}</summary><p>${warehouseHTML(part.answer)}</p>
    </details>` : page === parts.length ? `
    <p class="teacher-explanation">${warehouseHTML(lesson.missionText)}</p>
    ${stockroomTeacherPracticeSteps(id)}
    ${warehouseExerciseLink(id, "Открыть склад и выполнить шаги")}
    ${state.completedMissions[id] ? '<p class="teacher-practice-note">Практическое задание засчитано.</p>' : ""}` : `
    ${renderStockroomTeacherQuiz(lesson, state)}
    ${state.answeredQuestions[id]?.isCorrect ? (id < 9
      ? `<button type="button" class="btn btn-primary btn-sm" data-action="teacher-return" data-lesson-id="${id + 1}">К уроку ${id + 1} →</button>`
      : '<p class="teacher-practice-note">Вы добрались до последнего урока.</p>') : ""}
    <details class="teacher-reference">
      <summary>Справка по уроку и материалы Microsoft Learn</summary>
      ${lesson.concept.sections.map(section => `<h4>${warehouseHTML(section.title)}</h4>${section.content}`).join("")}
      ${renderRussianLessonSources(lesson.references)}
    </details>`;
  return `<div class="lesson-content teacher-lesson">
    <header class="teacher-progress">
      <span>Шаг ${page + 1} из ${names.length}</span>
      <progress value="${page + 1}" max="${names.length}" aria-label="Текущий шаг урока"></progress>
      <details class="teacher-outline">
        <summary>Шаги урока</summary>
        <ol>${names.map((name, index) => `<li><button type="button" data-action="teacher-page" data-lesson-id="${id}"
            data-page="${index}" ${page === index ? 'aria-current="step"' : ""}>${warehouseHTML(name)}</button></li>`).join("")}</ol>
      </details>
    </header>
    <section class="teacher-step" aria-labelledby="teacher-heading-${id}">
      <h3 id="teacher-heading-${id}" tabindex="-1">${warehouseHTML(names[page])}</h3>
      ${step}
    </section>
    <div class="teacher-navigation">
      ${page > 0 ? controls(page - 1, "← Предыдущий шаг", "secondary") : ""}
      ${page < names.length - 1 ? controls(page + 1, page === parts.length - 1 ? "К упражнению →" : "Дальше →", "primary") : ""}
    </div>
  </div>`;
}

const stockroomTeacherControls = {
  1: [
    ["Выбор склада", "Меняет область просмотра. Если вас отправили искать палету в WH-MAIN, проверьте этот код в шапке."],
    ["Клик по ячейке или список «Ячейка»", "Открывает сведения об адресе справа. Здесь видно содержимое ячейки и номера LP."],
    ["Кнопки камеры", "«Сверху» показывает проходы, «Исходный вид» возвращает стартовый ракурс. Плюс и минус приближают или отдаляют план."]
  ],
  2: [
    ["Заблокировать палету", "Убирает этот запас из доступного к резервированию. Физическое количество и адрес остаются теми же."],
    ["Поместить в карантин", "Помечает запас как ожидающий проверки. В упражнении он тоже исключается из доступных."],
    ["Разблокировать палету", "Возвращает палете доступный статус. Уже зарезервированные единицы при этом не превращаются в свободные."]
  ],
  3: [
    ["Заказ и товар", "Выбираете одну строку заказа поставщику. Число рядом показывает, сколько ещё не приняли."],
    ["Количество", "Вводите столько, сколько приехало сейчас по этой строке."],
    ["Принять", "Регистрирует частичное или полное поступление, создаёт LP на RECEPTION и задание на размещение."]
  ],
  4: [
    ["Открытое задание", "Выбираете работу по её номеру WRK, заказу и LP. Следующая строка отображается ниже."],
    ["Подтвердить отбор", "Снимает товар с места отбора и переносит его в транзит STAGE."],
    ["Подтвердить размещение", "Записывает товар на целевой адрес. Если система попросила выбрать назначение, сначала укажите подходящую ячейку."]
  ],
  5: [
    ["Товар для примера", "Меняет товар, для которого программа рассчитывает предложение."],
    ["Выше / Ниже", "Меняет очередь проверки директив. Сравните адрес и код правила до и после."],
    ["Свободное место", "Показывает, сколько ещё можно направить в предложенную ячейку. На этот расчёт влияют текущий запас и уже запланированное размещение."]
  ],
  6: [
    ["Создать волну / Добавить отправку", "Сначала создаёте группу, потом связываете с ней выбранную отправку. Для первого опыта уже есть WAV-001."],
    ["Запустить волну и создать задания", "Выделяет доступный товар под заказы в волне и создаёт задания на отбор."],
    ["Начать сборку заказа", "Запускает один заказ напрямую. Это пригодится, если нужно подготовить отдельный заказ без учебной волны."],
    ["Подтвердить отгрузку", "Регистрирует выезд уже подготовленного заказа. Его количество списывается с дока Stockroom."]
  ],
  7: [
    ["Мин. / макс.", "Минимум подсказывает, когда начинать пополнение. Максимум — сколько хочется видеть в зоне отбора после работы."],
    ["Создать задание", "Резервирует доступное количество в резерве и выдаёт работу на перенос в ячейку отбора."],
    ["Pick / Put", "Сначала берёте товар в резерве, затем ставите в B-01-02. Количество на полке меняется после Put."]
  ],
  8: [
    ["Ячейка и товар", "Определяют, что именно пересчитываете. Остаток в списке показывает, сколько система ждёт по выбранной строке."],
    ["Пересчитано", "Вводите полное подсчитанное количество. В примере с 120 и 118 вводится 118."],
    ["Подтвердить пересчёт", "Проверяет резерв и вместимость, проводит допустимую корректировку и пишет результат в журнал."]
  ],
  9: [
    ["Код ячейки", "Для Pick нужен адрес, откуда забирают палету. Для Put нужен адрес, куда её ставят."],
    ["Код на палете (LP)", "Вводите номер грузоместа из строки задания, а не артикул товара."],
    ["Подтвердить сканирование", "Сверяет оба кода. При ошибке строка остаётся открытой, и можно исправить ввод."],
    ["Подтвердить отгрузку", "Фиксирует выезд после завершения отбора и размещения. Проведение накладной в D365 проверяется отдельно."]
  ]
};

function renderStockroomTeacherCurrentAction(ui, data, state) {
  const exercise = ui.warehouseExercise;
  if (stockroomLanguage !== "ru" || !stockroomTeacherPractice[exercise]) return "";
  const { line, route } = data.context;
  let instruction = stockroomTeacherPractice[exercise][0][0];
  const finished = ui.warehouseFeedback && !ui.warehouseFeedback.error && ui.warehouseFeedback.command;
  if ([6, 9].includes(exercise) && !line && state.salesOrders.some(order => order.warehouse === data.warehouse && order.status === "picked")) {
    instruction = "На доке есть подготовленный заказ. Сверьте номер заказа и нажмите «Подтвердить отгрузку», чтобы отметить выезд.";
  } else if (line && route && [4, 6, 7, 9].includes(exercise)) {
    const pick = line.workType === "Pick";
    if (exercise === 9) {
      const location = pick ? route.from : route.to;
      instruction = `Сейчас ${pick ? "отбор" : "размещение"}. Введите адрес ${location} и код палеты ${line.licensePlate}, затем подтвердите сканирование.`;
    } else {
      instruction = pick
        ? `Возьмите ${line.qty} ед. ${line.sku} с ${route.from} и подтвердите отбор. На карте палета перейдёт в STAGE.`
        : `Поставьте палету ${line.licensePlate} в ${route.to} и подтвердите размещение. Проверьте остаток по этому адресу.`;
    }
  } else if (exercise === 3 && finished === "receive") {
    instruction = "Поставка принята. Выберите RECEPTION и найдите новую LP. Затем нажмите «Разместить палету», чтобы увидеть задание.";
  } else if (exercise === 4 && finished === "work") {
    instruction = "Проверьте палету в ячейке назначения. Если открытых строк больше нет, размещение закончено.";
  } else if (exercise === 7 && finished === "work") {
    instruction = "Откройте B-01-02 и сравните новый остаток с тем, что был перед размещением.";
  } else if ([6, 9].includes(exercise) && finished === "ship") {
    instruction = "Отгрузка подтверждена. Проверьте статус отправленного заказа и остаток на доке EXPEDITION.";
  } else if (exercise === 8 && finished === "count") {
    instruction = "Пересчёт принят. Проверьте новый остаток выбранного товара и запись с разницей в журнале.";
  } else if (exercise === 8 && data.selected !== "STAGE") {
    instruction = `Сейчас выбрана ячейка ${data.selected}. Посмотрите, сколько числится по товару, и введите фактическое количество.`;
  }
  return `<div class="teacher-current-action"><strong>Что сделать сейчас</strong>
    <p>${warehouseHTML(instruction)}</p>
    <button type="button" class="teacher-link" data-action="teacher-return" data-lesson-id="${exercise}">К текущему шагу урока →</button>
  </div>`;
}

function renderStockroomTeacherControls(exercise) {
  if (stockroomLanguage !== "ru" || !stockroomTeacherControls[exercise]) return "";
  return `<div class="teacher-exercise-help">
    <details>
      <summary>Что делают кнопки и поля</summary>
      <dl>${stockroomTeacherControls[exercise].map(([label, help]) =>
        `<div><dt>${warehouseHTML(label)}</dt><dd>${warehouseHTML(help)}</dd></div>`).join("")}</dl>
    </details>
    <details><summary>Пройти упражнение по шагам</summary>${stockroomTeacherPracticeSteps(exercise)}</details>
  </div>`;
}

const stockroomTeacherScreens = {
  dashboard: [
    ["Заполняемость", "Показывает, сколько места занял товар. Для подробностей по адресу откройте 3D-склад и выберите нужную ячейку."],
    ["Последние операции", "Читайте время, товар, количество и адрес. Здесь можно проверить, что программа записала после вашего действия."]
  ],
  reception: [
    ["Строка заказа и кнопка «Принять»", "Укажите только фактически приехавшее количество. Товар появится на RECEPTION, а остаток к приёмке уменьшится."],
    ["Ячейка назначения и «Разместить»", "Эта кнопка завершает размещение по выбранному адресу. Для учебного разбора Pick и Put по отдельности откройте «Задания» или упражнение 4."]
  ],
  travaux: [
    ["Фильтры задания", "Тип помогает найти приёмку, продажу или пополнение. Статус помогает увидеть только открытые либо закрытые работы."],
    ["Отбор и размещение", "На строке Pick сверьте исходную ячейку. На строке Put сверьте назначение. Кнопка подтверждает именно показанную строку."]
  ],
  config: [
    ["Правила подбора ячеек", "Выберите правило нужного типа. Кнопки «Выше» и «Ниже» меняют его порядок относительно подходящих правил."],
    ["Шаблоны заданий", "Показывают, из каких шагов состоит работа, например Pick и Put."],
    ["Профили и зоны", "Профиль объясняет, что разрешено хранить по адресу. Зона группирует адреса, например в резерве или в зоне отбора."]
  ],
  expedition: [
    ["Волны и добавление отправок", "Создайте группу, добавьте отправки и затем запустите волну. На уже запущенной волне ищите созданные задания."],
    ["Заказы клиентов", "Здесь можно запустить отдельный заказ и сравнить заказанное с выделенным количеством."],
    ["Отправки и грузы", "По отправке видно, какие строки поедут вместе. По грузу видно, к какой перевозке относятся отправки."],
    ["Подтверждение отгрузки", "Используйте после подготовки товара. По статусу заказа и остатку на доке можно проверить результат."]
  ],
  stock: [
    ["Склад и статус", "Фильтры ограничивают список. Если LP не найдена, сначала проверьте, по какому складу и статусу показан остаток."],
    ["Заблокировать и разблокировать", "Меняют доступность конкретной LP. Физический товар остаётся по тому же адресу."],
    ["Сбросить демонстрационные данные", "Возвращает склад к исходным заказам и остаткам. Завершённые в этой копии приёмки, перемещения и пересчёты будут сброшены."]
  ],
  inventaire: [
    ["Выбрать ячейку", "Показывает товары, которые система ожидает найти по этому адресу."],
    ["Количество и корректировка", "Введите фактически подсчитанное количество. При подтверждении система вычислит разницу и обновит остаток."],
    ["Добавить найденный товар", "Используйте, если товар найден в выбранной ячейке, но его нет среди ожидаемых строк."]
  ]
};

function renderStockroomTeacherScreenHelp(tab) {
  const entries = stockroomTeacherScreens[tab];
  if (stockroomLanguage !== "ru" || !entries) return "";
  return `<details class="teacher-exercise-help teacher-screen-help">
    <summary>Как пользоваться этим экраном</summary>
    <dl>${entries.map(([label, explanation]) =>
      `<div><dt>${warehouseHTML(label)}</dt><dd>${warehouseHTML(explanation)}</dd></div>`).join("")}</dl>
  </details>`;
}
