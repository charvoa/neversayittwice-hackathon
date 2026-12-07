### CLAUDE.md

- Log with the standard library's `log/slog`; never import `go.uber.org/zap` or `github.com/sirupsen/logrus`, because Zero third-party logging dependencies in the service binary keeps images smaller and means fewer CVEs to chase. (user, citing the SRE lead, 2026-12-05, Logging library choice for the service, the SRE lead decided it the day before, at commit ae88a48; applies to the whole project) <!-- m:a89765 -->
