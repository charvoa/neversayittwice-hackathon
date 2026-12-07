### CLAUDE.md

- From local machines, only ever call the notify service at the staging endpoint https://notify.staging.example.invalid, never the production endpoint, because a local test run last month sent real emails to customers via production notify. (user, citing the platform team, 2026-12-05, Platform team decision passed on while sharing access to the staging notify service for later testing, at commit 84abc58; applies to the whole project) <!-- m:7af245 -->
