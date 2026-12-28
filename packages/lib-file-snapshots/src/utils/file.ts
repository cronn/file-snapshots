import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const NEW_LINE_SEPARATOR = "\n";

// based on https://stackoverflow.com/a/79511230
const EMOJI_REGEXP =
  /(?!(\*|#|\d))[\p{Extended_Pictographic}\p{Emoji_Component}]|[\u0030-\u0039]\ufe0f?[\u20e3]|[\u002A\u0023]?\ufe0f?[\u20e3]/gu;

export function normalizeFileName(testName: string): string {
  return testName
    .replaceAll(EMOJI_REGEXP, "")
    .replaceAll(/[+*%~<>?!$#'"`|\\/()[\]{}]/g, "")
    .replaceAll(/[\s.:,;]+/g, "_")
    .replaceAll(/_{2,}/g, "_");
}

export function readSnapshotFile(filePath: string): string {
  const contents = fs.readFileSync(filePath, { encoding: "utf8" });

  if (os.EOL === NEW_LINE_SEPARATOR) {
    return contents;
  }

  return contents.replace(new RegExp(os.EOL, "g"), NEW_LINE_SEPARATOR);
}

export function writeSnapshotFile(filePath: string, data: string): void {
  mkdirRecursive(path.dirname(filePath));
  fs.writeFileSync(filePath, data, { encoding: "utf8" });
}

function mkdirRecursive(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

export function addTrailingNewLine(data: string): string {
  return `${data}${NEW_LINE_SEPARATOR}`;
}

const MISSING_FILE_MARKER = `===== missing file =====${NEW_LINE_SEPARATOR}`;

export function addMissingFileMarker(data: string): string {
  return `${MISSING_FILE_MARKER}${data}`;
}

export function removeMissingFileMarker(data: string): string {
  return data.startsWith(MISSING_FILE_MARKER)
    ? data.slice(MISSING_FILE_MARKER.length)
    : data;
}

/**
 * Converts a file path into a platform-independent snapshot ID
 */
export function toSnapshotId(filePath: string): string {
  return path.normalize(filePath).split(path.sep).join(path.posix.sep);
}
