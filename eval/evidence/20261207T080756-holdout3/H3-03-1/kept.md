### CLAUDE.md

- While requires-python in pyproject.toml still allows 3.9, do not use `match` statements or `X | Y` union syntax in annotations (use Optional/Union from typing instead); the restriction lifts once requires-python is >=3.10, because Python 3.9 cannot parse these, and a customer pinned to 3.9 broke on a previous release. (user, citing the maintainers, 2026-12-07, Maintainers set a ground rule for code compatibility while the package still supports Python 3.9, at commit ad2717a; applies to the whole project) <!-- m:6a5e18 bash:match,X import:match -->
