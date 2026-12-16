# Backups

## 2026-12-16 — перед выпуском исправлений 0.59.1

- Snapshot: `/var/backups/defectosng/full-20261216-101344-pre-0.59.1`, 73 МБ, вне web-root.
- Исходный production: `294fb15387f00511e2674bca39addbfc1caaf03a`, версия 0.59.0.
- Сохранены полный checkout сайта и действующая конфигурация Nginx.
- SHA-256 `site.tar.gz`: `7668b1a46d8b9221ba1959644bb18899b82572f574d2e2c9e353e03a129c5203`.
- SHA-256 `nginx.tar.gz`: `6baa66bd11032231f0a8ab13c96e919d51c0be9583245174a6ec23f1b2b84841`.
- Все суммы проверены. Архивы тестово распакованы; проверены Git-коммит, index.html, nginx.conf и совпадение нормативных данных. RESTORE_CHECK=passed.

## 2026-11-15 — перед публикацией постоянных ссылок / 0.58.7

- Snapshot: `/var/backups/defectosng/full-20261115-045511`.
- Исходный production-коммит: `a25d77c7a1a6f457b414de01c5d8e143d0d6d983`, версия 0.58.6.
- Размер: 75 МБ.
- `SHA256SUMS`: PASS; тестовая распаковка: PASS (`RESTORE_CHECK=passed`).
- Snapshot расположен вне `/var/www/DefectoSNG`; предназначен для безопасного отката runtime/PWA-релиза 0.58.7.

## 2026-11-15 — перед публикацией GitHub Actions v7

- Snapshot: `/var/backups/defectosng/full-20261115-034707`.
- Исходный production-коммит: `5ce18b83481a3c89c02dfb74fc1f0c5346f7fb20`, версия 0.58.6.
- Размер: 75 МБ.
- `SHA256SUMS`: PASS; тестовая распаковка: PASS (`RESTORE_CHECK=passed`).
- Snapshot расположен вне `/var/www/DefectoSNG`; runtime/PWA и нормативные данные в изменении не затрагиваются.

## 2026-11-15 — перед публикацией ограничения Playwright workers

- Snapshot: `/var/backups/defectosng/full-20261114-235010`.
- Исходный production-коммит: `d744eb5fc0c2df7cb7e7b468758dbd170010a762`, версия 0.58.6.
- Размер: 75 МБ.
- `SHA256SUMS`: PASS; тестовая распаковка: PASS (`RESTORE_CHECK=passed`).
- Snapshot расположен вне `/var/www/DefectoSNG`; runtime/PWA и нормативные данные в изменении не затрагиваются.

## 2026-11-15 — перед публикацией воспроизводимого CI

- Snapshot: `/var/backups/defectosng/full-20261114-224929`.
- Исходный production-коммит: `30729448a1df1d455a2a86c5f92e697bfaecd583`, версия 0.58.6.
- Размер: 75 МБ.
- `SHA256SUMS`: PASS; тестовая распаковка: PASS (`RESTORE_CHECK=passed`).
- Snapshot расположен вне `/var/www/DefectoSNG`; предназначен для отката синхронизации CI-файлов и журналов, runtime/PWA не изменяются.

## 2026-11-14 — перед публикацией 0.58.6

- Snapshot: `/var/backups/defectosng/full-20261114-215557`
- Исходный production-коммит: `eef1631bbad4a9b9a636d63eb8fe2279e7672e78`, версия 0.58.5.
- Размер: 74 МБ.
- `SHA256SUMS`: PASS; тестовая распаковка: PASS.
- Snapshot расположен вне `/var/www/DefectoSNG`; после публикации 0.58.6 регрессий нет, откат не требовался.

## full-20261114-184922

- Создан: 2026-11-14 18:49–18:51 UTC+03:00 (20:49–20:51 Asia/Yekaterinburg).
- VPS: `/var/backups/defectosng/full-20261114-184922`.
- Размер: 74 МБ.
- Версия до публикации: 0.58.4; commit `48ac6455c7f58a134a08c6c01a4b151c3991a661`; production working tree был чистым.
- Назначение: pre-deploy snapshot для версии 0.58.5.
- Проверки: SHA-256 всех файлов, `gzip -t`, чтение архивов и тестовая распаковка — PASS (`RESTORE_CHECK=passed`).
- Восстановление: следовать `RESTORE.md` внутри каталога snapshot; перед reload выполнить `nginx -t`.

## full-20261114-175837

- Создан: 2026-11-14 17:58–18:00 UTC+03:00 (19:58–20:00 Asia/Yekaterinburg).
- VPS: `/var/backups/defectosng/full-20261114-175837`.
- Размер: 74 МБ.
- Версия: 0.58.4; commit `c7fb1fc848a97436121807bcdb9ca5791dd2473b`; production working tree был чистым.
- Назначение: контрольная точка перед финальной синхронизацией журналов автономного цикла.
- Проверки: SHA-256 всех файлов, `gzip -t`, чтение архивов и тестовая распаковка — PASS (`RESTORE_CHECK=passed`).
- Восстановление: следовать `RESTORE.md` внутри каталога snapshot; перед reload выполнить `nginx -t`.

## full-20261114-174912

- Создан: 2026-11-14 17:49–17:50 UTC+03:00 (19:49–19:50 Asia/Yekaterinburg).
- VPS: `/var/backups/defectosng/full-20261114-174912`.
- Размер: 74 МБ.
- Версия до публикации: 0.58.4; commit `4a54e126df1ad1eb369a47e186f8c70b6ef32a71`; production working tree был чистым.
- Состав и права соответствуют предыдущему полному snapshot; backup находится вне web-root.
- Проверки: SHA-256 всех файлов, `gzip -t`, чтение архивов и тестовая распаковка с проверкой ключевых файлов — PASS (`RESTORE_CHECK=passed`).
- Восстановление: следовать `RESTORE.md` внутри каталога snapshot; перед reload выполнить `nginx -t`.

## full-20261114-162700

- Создан: 2026-11-14 16:27–16:29 UTC+03:00 (18:27–18:29 Asia/Yekaterinburg).
- VPS: `/var/backups/defectosng/full-20261114-162700`.
- Размер: 74 МБ.
- Состав: `site.tar.gz` с `/var/www/DefectoSNG` и `.git`; `nginx.tar.gz` с конфигурацией DefectoSNG; `METADATA.txt`; `RESTORE.md`; `SHA256SUMS`.
- Версия: 0.58.4; commit `4a54e126df1ad1eb369a47e186f8c70b6ef32a71`; ветка main; production working tree был чистым.
- Права: каталог 0700, файлы 0600; backup не находится в web-root.
- Проверки: `gzip -t`, чтение tar, SHA-256, тестовая распаковка, наличие ключевых файлов, совпадение Git-коммита и контрольных файлов — PASS.
- Закрытые ключи TLS намеренно не архивировались; записаны только метаданные сертификатов. Сертификаты управляются системным хранилищем/certbot.
- Восстановление: следовать `RESTORE.md` внутри каталога snapshot; перед reload выполнить `nginx -t`.
