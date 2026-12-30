# FireVelaks 0.3 — Vela native browser prototype
Графический HTML-рендерер для Xiaomi Watch S4 41 мм (466×466). Собственный блоковый движок FireVelaks: заголовки, абзацы, ссылки, сетевые изображения, вертикальная прокрутка, ограниченная подгрузка блоков, история и экранная клавиатура. HTTPS. Не Gecko и не полноценная реализация HTML/CSS/JS: скрипты, формы, видео и произвольный CSS не исполняются. Изображения зависят от сетевых возможностей прошивки и декодеров Vela. Не вводите пароли: авторизация не реализована.
 
## Сборка
- npm install
- npm test
- npm run release
- GitHub Actions подписывает RPK только секретами RPK_PRIVATE_PEM и RPK_CERTIFICATE_PEM.
Шрифт DejaVu Sans 2.37 загружается из официального GitHub-релиза как src/common/ru.ttf с проверкой SHA-256 и лицензией. Поддержка @font-face зависит от прошивки.
 
## Источники
- https://github.com/dejavu-fonts/dejavu-fonts
- https://github.com/oryonatan/xiaomi-band-development
- https://github.com/if-kurt/xiaomi-watch-selfhost-monitor
- https://iot.mi.com/vela/quickapp/en/components/basic/image.html
- https://iot.mi.com/vela/quickapp/en/components/container/scroll.html
- https://github.com/mozilla-firefox/firefox (справочно; код Gecko не включён)
 
Тесты движка запускаются в Node.js. Реальное устройство не тестировалось.

## 0.4.0
Поддержка простых CSS-селекторов (тег, класс, id) и безопасного подмножества стилей: цвет, жирность, размер, выравнивание, скрытие. Поддержка base href, srcset, русской клавиатуры, поиска по Википедии, истории вперёд/назад и сохранения последнего адреса. Это автономный браузер для статического HTML, не порт Gecko. Не поддерживает произвольный CSS, JS, авторизацию или видео. Проверка на часах обязательна.

## 0.5.0
Новый круглый интерфейс, PNG-глифы из DejaVu Sans для кириллицы независимо от системного шрифта, ограничение числа одновременно отрисованных блоков. Встроенный ограниченный JS-интерпретатор на Acorn (https://github.com/acornjs/acorn): переменные, арифметика, условия, document.write как текст, document.title и getElementById().textContent. Без eval, внешних скриптов, сетевых запросов из JS, событий, полноценного DOM и циклов. Меню содержит локальный JS-тест. Не является полноценным Firefox; реальное устройство не проверено. Для локальной сборки требуется Pillow.
