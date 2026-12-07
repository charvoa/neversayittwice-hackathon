### CLAUDE.md

- Every timestamp printed or logged must be UTC in RFC 3339 format, never local time, because On-call dashboards merge logs from three time zones and local times scrambled the incident timeline. (user, citing the SRE lead, 2026-12-07, Set up at project start, rule came out of Monday's incident review; applies to the whole project) <!-- m:059a43 -->
