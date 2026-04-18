---
name: termux-android-paths
description: Working with Android file system paths (like DCIM or Pictures) inside a Termux environment.
---
# Termux Android Paths

When running Node.js scripts in Termux on Android, accessing the shared storage requires specific paths.

## Common Paths
- **DCIM (Camera/Gallery):** `/storage/emulated/0/DCIM/`
- **Pictures:** `/storage/emulated/0/Pictures/`
- **Downloads:** `/storage/emulated/0/Download/`

## Creating Output Directories

Always verify and create the directory before writing. Note the use of `0` (zero) instead of `O` (letter O) in `emulated/0`.

```javascript
import fs from "fs";
import path from "path";

const outputDir = "/storage/emulated/0/DCIM/termux-output";

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true }); // Very important to use recursive
}

const finalPath = path.join(outputDir, "output_image.png");
fs.copyFileSync(localGeneratedFile, finalPath);
```

## Permissions
Ensure Termux has storage permissions granted. Do not attempt to access directories outside of Termux's home or `/storage/emulated/0/` without explicit user setup.