
# message
> Missing validation file '[TMP_DIR]/validation/src/tests/feature/changed.txt.diff'

# actual
```
--- src/tests/feature/initial.txt
+++ src/tests/feature/changed.txt
@@ -1,2 +1,2 @@
 first
-second
+changed

```

# expected
```
===== missing file =====
--- src/tests/feature/initial.txt
+++ src/tests/feature/changed.txt
@@ -1,2 +1,2 @@
 first
-second
+changed

```

# expanded actual
```
first
changed

```

# expanded expected
```
===== missing file =====
first
changed

```

# output file
[TMP_DIR]/output/src/tests/feature/changed.txt.diff
```
--- src/tests/feature/initial.txt
+++ src/tests/feature/changed.txt
@@ -1,2 +1,2 @@
 first
-second
+changed

```

# validation file
[TMP_DIR]/validation/src/tests/feature/changed.txt.diff
```
===== missing file =====
--- src/tests/feature/initial.txt
+++ src/tests/feature/changed.txt
@@ -1,2 +1,2 @@
 first
-second
+changed

```
