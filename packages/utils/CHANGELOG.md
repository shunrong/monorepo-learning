# @hilime/utils

## 1.1.0

### Minor Changes

- 313cb1b: Add formatFileSize function for converting bytes to human-readable format

  This new utility function takes a number of bytes and returns a formatted string with appropriate units (Bytes, KB, MB, GB, TB).

  Example:

  - formatFileSize(1024) → "1 KB"
  - formatFileSize(1048576) → "1 MB"
