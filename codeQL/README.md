# codeql

custom codeql queries for the python code in `backend/` and `vision/`.

## layout

```
.codeql/
  qlpack.yml          query pack definition
  queries/            long functions, magic numbers, too many parameters,
                      missing docstrings
```

the queries run in the `codeql` job of `.github/workflows/ci.yml`. shared
ruff, mypy, bandit and pytest settings live in the root `pyproject.toml`.
