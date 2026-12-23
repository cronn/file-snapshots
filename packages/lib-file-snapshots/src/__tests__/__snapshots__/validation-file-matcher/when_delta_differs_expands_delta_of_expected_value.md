
# message
> Output file '[TMP_DIR]/output/changed.txt.diff'
does not match validation file '[TMP_DIR]/validation/changed.txt.diff'

# actual
```
--- initial.txt
+++ changed.txt
@@ -1,2 +1,2 @@
 first
-second
+other

```

# expected
```
--- initial.txt
+++ changed.txt
@@ -1,2 +1,2 @@
 first
-second
+changed

```

# expanded actual
```
first
other

```

# expanded expected
```
first
changed

```

# output file
[TMP_DIR]/output/changed.txt.diff
> File does not exist.

# validation file
[TMP_DIR]/validation/changed.txt.diff
```
--- initial.txt
+++ changed.txt
@@ -1,2 +1,2 @@
 first
-second
+changed

```
