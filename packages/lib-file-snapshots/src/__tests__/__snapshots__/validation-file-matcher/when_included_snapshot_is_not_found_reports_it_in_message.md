
# message
> Output file '[TMP_DIR]/output/test.json'
does not match validation file '[TMP_DIR]/validation/test.json'

Included snapshots 'header.json' were not found, their content may differ from the included snapshots.

# actual
```
[
  {
    "banner": "Changed header"
  }
]

```

# expected
```
[
  {
    "$include": "header.json"
  }
]

```

# expanded actual
```
[
  {
    "banner": "Changed header"
  }
]

```

# expanded expected
```
[
  {
    "banner": "Header"
  }
]

```

# output file
[TMP_DIR]/output/test.json
> File does not exist.

# validation file
[TMP_DIR]/validation/test.json
```
[
  {
    "$include": "header.json"
  }
]

```
