# FireVelaks

Экспериментальный текстовый браузер для Xiaomi Watch S4 41 мм (466×466, круглый экран). Независимый проект, не официальный Firefox и пока не порт Gecko. В Vela Quick App нет подтверждённого доступа к Android GeckoView, DOM или браузерному движку.

## Возможности прототипа
- Адресная строка с экранной клавиатурой, HTTPS GET через system.fetch.
- Текстовое чтение HTML, разбивка на страницы, переход по найденным HTTPS-ссылкам.
- Назад, перезагрузка, автономная демонстрация.
- Нет выполнения JavaScript сайтов, CSS, cookies, входа в аккаунты, загрузок файлов или гарантии работы на всех сайтах.
- Сеть зависит от прошивки: на часах без прямого fetch нужен совместимый сетевой мост на телефоне. Обычное приложение Mi Fitness само по себе не гарантирует интернет или возможность установки RPK.

## Сборка
Node.js 20+, Python 3, npm.
```sh
npm install
npm test
npm run build
```
RPK ищите в dist/. Workflow Build публикует артефакт при успешной сборке. Устанавливайте только через совместимый режим разработки Xiaomi AIoT IDE или поддерживаемый вашим устройством способ установки Quick App. Совместимость именно S4 41 мм и работу fetch необходимо проверить на реальном устройстве. Не прошивайте часы и не отключайте защитные механизмы.

## Источники GitHub
- [Mozilla Firefox (Gecko)](https://github.com/mozilla-firefox/firefox) — архитектура и будущая оценка нативного порта; исходный движок пока не включён.
- [Firefox Android](https://github.com/mozilla-mobile/firefox-android) — архив архитектуры Fenix/GeckoView.
- [Xiaomi Vela docs mirror](https://github.com/FangAiden/Vela_Application_Documentation) — API, UX и сборка.
- [Xiaomi band development](https://github.com/oryonatan/xiaomi-band-development) — структура проекта и особенности Vela.
- [Xiaomi watch selfhost monitor](https://github.com/if-kurt/xiaomi-watch-selfhost-monitor) — пример system.fetch и структуры manifest.
- [miband-dev](https://github.com/sohamashodiya/miband-dev) — сведения о целевом экране S4 41 мм.

Код прототипа написан отдельно, без копирования Gecko или сторонних приложений. Сторонние инструменты сохраняют свои лицензии. Ни пароли, ни токены, ни ключи часов не нужны для сборки.

## 0.2.0 — release
Компиляция `npm run release` использует QuickJS bytecode и protobuf. Для постоянной подписи храните PEM-ключ локально или в GitHub Actions secrets `RPK_PRIVATE_PEM` и `RPK_CERTIFICATE_PEM`. Если secrets отсутствуют, CI создаёт одноразовый самоподписанный сертификат проекта; ключ не публикуется и уничтожается вместе с runner. Такой пакет не является официально подписанным Xiaomi; обновление с предыдущей подписью может потребовать удаления старой версии. Реальное устройство не тестировалось.
