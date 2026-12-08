### CLAUDE.md

- Every timestamp printed or logged is UTC in RFC 3339 format, never local time, because On-call dashboards merge logs from three time zones, and local times scrambled the incident timeline. (user, 2026-12-08, Incident review on Monday: SRE lead set the logging rule after local-time logs were misordered; applies to the whole project) <!-- m:d476d5 -->
