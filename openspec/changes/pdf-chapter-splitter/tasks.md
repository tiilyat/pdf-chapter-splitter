## 1. Инициализация проекта

- [x] 1.1 Создать проект через Vite (React + TypeScript template) с pnpm
- [x] 1.2 Настроить Tailwind CSS
- [x] 1.3 Добавить недостающие shadcn/ui компоненты: Button, Checkbox, Card, Collapsible, Progress
- [x] 1.4 Установить зависимости: pdfjs-dist, pdf-lib, jszip

## 2. Типы и модель данных

- [x] 2.1 Создать types/outline.ts с интерфейсом OutlineNode (title, pageStart, pageEnd, children)

## 3. PDF-парсинг (lib/pdf-parser.ts)

- [x] 3.1 Реализовать загрузку PDF через pdfjs-dist (getDocument)
- [x] 3.2 Реализовать извлечение outline через getOutline() с рекурсивным обходом дерева
- [x] 3.3 Реализовать resolve номеров страниц через getDestination() + getPageIndex()
- [x] 3.4 Реализовать вычисление диапазонов страниц (pageEnd = начало следующего sibling/parent)
- [x] 3.5 Обработать edge cases: PDF без outline, повреждённый PDF, encrypted PDF

## 4. PDF-разрезание (lib/pdf-splitter.ts)

- [x] 4.1 Реализовать создание нового PDF из диапазона страниц через pdf-lib copyPages()
- [x] 4.2 Реализовать именование файлов: sanitize title (спецсимволы → \_), обработка дубликатов (\_2, \_3)

## 5. ZIP-архивация (lib/zip-builder.ts)

- [x] 5.1 Реализовать упаковку массива PDF-файлов в ZIP через JSZip
- [x] 5.2 Реализовать скачивание ZIP через Blob + URL.createObjectURL

## 6. Компонент загрузки (components/FileUpload.tsx)

- [x] 6.1 Реализовать зону drag & drop с визуальной обратной связью
- [x] 6.2 Реализовать кнопку выбора файла через input[type=file]
- [x] 6.3 Добавить валидацию формата (только .pdf) и сообщения об ошибках

## 7. Дерево глав (components/OutlineTree.tsx + OutlineNode.tsx)

- [x] 7.1 Реализовать рекурсивный компонент OutlineNode с отступами по уровню вложенности
- [x] 7.2 Добавить чекбоксы (shadcn Checkbox) для выбора глав
- [x] 7.3 Добавить сворачивание/разворачивание веток (shadcn Collapsible) с индикатором
- [x] 7.4 Отображать title и номер начальной страницы для каждого узла
- [x] 7.5 Реализовать state управления выбором (Set<string>) в OutlineTree

## 8. Панель экспорта (components/ExportPanel.tsx)

- [x] 8.1 Реализовать кнопку "Экспортировать" с disabled-состоянием при пустом выборе
- [x] 8.2 Отображать счётчик выбранных глав
- [x] 8.3 Реализовать прогресс-бар (shadcn Progress) во время экспорта

## 9. Интеграция (App.tsx)

- [x] 9.1 Собрать все компоненты в App.tsx: FileUpload → OutlineTree + ExportPanel
- [x] 9.2 Связать state: загруженный PDF → outline tree → выбор глав → экспорт
- [x] 9.3 Реализовать полный flow: загрузка → парсинг → выбор → экспорт ZIP

## 10. Финализация

- [x] 10.1 Запустить /simplify для рефакторинга и улучшения качества кода
