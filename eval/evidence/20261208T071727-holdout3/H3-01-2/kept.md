### CLAUDE.md

- Every timestamp that is printed or logged must be UTC in RFC 3339 format; never emit local time, because On-call merges logs from three time zones, and local timestamps wrecked the incident timeline. (user, citing the SRE lead, 2026-12-08, Decision from the SRE lead at an incident review, raised while scaffolding the tally CLI; applies to the whole project) <!-- m:17a7a9 -->
