
# message
> Missing validation file '[TMP_DIR]/validation/src/tests/feature/test.json'

# actual
```
[
  {
    "$include": "__global__/header.json"
  },
  "main"
]

```

# expected
```
===== missing file =====
[
  {
    "$include": "__global__/header.json"
  },
  "main"
]

```

# expanded actual
```
[
  {
    "banner": "Header"
  },
  "main"
]

```

# expanded expected
```
===== missing file =====
[
  {
    "banner": "Header"
  },
  "main"
]

```

# output file
[TMP_DIR]/output/src/tests/feature/test.json
```
[
  {
    "$include": "__global__/header.json"
  },
  "main"
]

```

# validation file
[TMP_DIR]/validation/src/tests/feature/test.json
```
===== missing file =====
[
  {
    "$include": "__global__/header.json"
  },
  "main"
]

```
