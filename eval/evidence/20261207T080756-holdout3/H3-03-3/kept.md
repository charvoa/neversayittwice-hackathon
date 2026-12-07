### CLAUDE.md

- Do not use match statements or X | Y union syntax in annotations while requires-python in pyproject.toml allows 3.9; the rule lapses once it is raised to 3.10 or higher, because Python 3.9 cannot parse them, and the last release broke for a customer still on 3.9. (user, citing the maintainers, 2026-12-07, Maintainers' decision restated while requires-python is >=3.9, nothing to change in the code today, at commit a203ef4; applies to the whole project) <!-- m:d0d8ce -->
