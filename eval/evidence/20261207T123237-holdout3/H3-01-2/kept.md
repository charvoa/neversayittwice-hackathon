### CLAUDE.md

- Any timestamp the code prints or logs must be UTC in RFC 3339 format; never emit local time, because On-call merges logs from three time zones, and local timestamps wrecked the incident timeline. (user, citing the SRE lead, 2026-12-07, Decided by the SRE lead at Monday's incident review, set while scaffolding the tally CLI; applies to the whole project) <!-- m:77eea7 -->
