import type { ApkMetadataInput } from "../services/api";

const ANDROID_PERMISSIONS = [
  "RECEIVE_SMS",
  "READ_SMS",
  "SEND_SMS",
  "BIND_ACCESSIBILITY_SERVICE",
  "SYSTEM_ALERT_WINDOW",
  "REQUEST_INSTALL_PACKAGES",
  "READ_CONTACTS",
  "READ_CALL_LOG",
  "CALL_PHONE",
  "READ_PHONE_STATE",
  "ACCESS_FINE_LOCATION",
];

function extractZipEntryNamesFromCentralDir(tailBytes: Uint8Array): string[] {
  const names: string[] = [];
  if (tailBytes.length < 46) return names;
  const view = new DataView(tailBytes.buffer, tailBytes.byteOffset, tailBytes.byteLength);
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const maxEntries = 800;

  for (let j = 0; j + 46 <= tailBytes.length && names.length < maxEntries; j++) {
    if (
      tailBytes[j] === 0x50 &&
      tailBytes[j + 1] === 0x4b &&
      tailBytes[j + 2] === 0x01 &&
      tailBytes[j + 3] === 0x02
    ) {
      const nameLen = view.getUint16(j + 28, true);
      const extraLen = view.getUint16(j + 30, true);
      const commentLen = view.getUint16(j + 32, true);
      if (nameLen > 0 && nameLen < 512 && j + 46 + nameLen <= tailBytes.length) {
        names.push(decoder.decode(tailBytes.subarray(j + 46, j + 46 + nameLen)));
        j += 45 + nameLen + extraLen + commentLen;
      }
    }
  }
  return names;
}

function extractZipEntryNamesFromLocalHeaders(headBytes: Uint8Array): string[] {
  const names: string[] = [];
  if (headBytes.length < 30) return names;
  const view = new DataView(headBytes.buffer, headBytes.byteOffset, headBytes.byteLength);
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const maxEntries = 400;

  let i = 0;
  let scannedBytes = 0;
  while (i + 30 < headBytes.length && names.length < maxEntries && scannedBytes < 2_500_000) {
    if (
      headBytes[i] === 0x50 &&
      headBytes[i + 1] === 0x4b &&
      headBytes[i + 2] === 0x03 &&
      headBytes[i + 3] === 0x04
    ) {
      const nameLen = view.getUint16(i + 26, true);
      const extraLen = view.getUint16(i + 28, true);
      const compressedSize = view.getUint32(i + 18, true);
      if (nameLen > 0 && nameLen < 512 && i + 30 + nameLen <= headBytes.length) {
        names.push(decoder.decode(headBytes.subarray(i + 30, i + 30 + nameLen)));
      }
      const skipPayload =
        compressedSize > 0 && compressedSize !== 0xffffffff && compressedSize < 25_000_000
          ? compressedSize
          : 0;
      const step = Math.max(30, 30 + nameLen + extraLen + skipPayload);
      i += step;
      scannedBytes += 30 + nameLen;
      continue;
    }
    i++;
    scannedBytes++;
  }

  return names;
}

function extractReadableAsciiAndUtf16(bytes: Uint8Array, limit = 2_000_000): string {
  const slice = bytes.subarray(0, Math.min(bytes.length, limit));
  const out: string[] = [];
  for (let i = 0; i < slice.length; i++) {
    const b = slice[i];
    if (b >= 32 && b <= 126) {
      out.push(String.fromCharCode(b));
    } else if (b === 0) {
      // ignore UTF-16LE null bytes so Android XML strings stay contiguous
    } else {
      out.push(" ");
    }
  }
  return out.join("");
}

function findPackageName(printable: string): string | undefined {
  const matches = printable.match(/\b(?:com|in|org|net|io|app)\.[a-z0-9_]+\.[a-z0-9_.]{2,50}/gi) || [];
  for (const cand of matches) {
    const low = cand.toLowerCase();
    if (
      low.startsWith("schemas.android") ||
      low.startsWith("com.android.tools") ||
      low.endsWith(".xml") ||
      low.endsWith(".dex") ||
      low.endsWith(".png")
    ) {
      continue;
    }
    return cand;
  }
  return undefined;
}

/**
 * Strictly static, read-only local APK inspection in browser memory.
 * Never executes or installs any APK package.
 */
export async function inspectApkFileLocally(file: File): Promise<ApkMetadataInput> {
  const headLimit = Math.min(file.size, 3 * 1024 * 1024);
  const hashLimit = Math.min(file.size, 32 * 1024 * 1024);
  const tailStart = Math.max(0, file.size - 262_144);

  const [headBuf, tailBuf, hashBuf] = await Promise.all([
    file.slice(0, headLimit).arrayBuffer(),
    tailStart > 0 ? file.slice(tailStart, file.size).arrayBuffer() : Promise.resolve(new ArrayBuffer(0)),
    hashLimit <= headLimit ? Promise.resolve(null) : file.slice(0, hashLimit).arrayBuffer(),
  ]);

  const headBytes = new Uint8Array(headBuf);
  const tailBytes = tailStart > 0 ? new Uint8Array(tailBuf) : headBytes;
  const bytesToHash = hashBuf ? new Uint8Array(hashBuf) : headBytes;

  let sha256 = "";
  try {
    if (typeof crypto !== "undefined" && crypto.subtle && bytesToHash.length > 0) {
      const digest = await crypto.subtle.digest("SHA-256", bytesToHash);
      sha256 = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    // subtle crypto unavailable
  }

  // Verify ZIP/APK header magic bytes (PK\x03\x04 or empty ZIP PK\x05\x06)
  const isValidZip =
    headBytes.length >= 4 &&
    headBytes[0] === 0x50 &&
    headBytes[1] === 0x4b &&
    ((headBytes[2] === 0x03 && headBytes[3] === 0x04) ||
      (headBytes[2] === 0x05 && headBytes[3] === 0x06));

  const entryNames = Array.from(
    new Set([
      ...extractZipEntryNamesFromCentralDir(tailBytes),
      ...extractZipEntryNamesFromLocalHeaders(headBytes),
    ])
  );

  const certEntries = entryNames.filter((n) => /^META-INF\/.+\.(RSA|DSA|EC|SF)$/i.test(n));
  const tailPrintable = extractReadableAsciiAndUtf16(tailBytes, 262_144);
  const headPrintable = extractReadableAsciiAndUtf16(headBytes, 2_500_000);

  // Android APK Signature Scheme v2/v3 ("APK Sig Block 42") lives near the ZIP Central Directory at file tail
  const hasSigV2Block =
    tailPrintable.includes("APK Sig Block 42") || headPrintable.includes("APK Sig Block 42");
  const hasSigningCert = isValidZip && (certEntries.length > 0 || hasSigV2Block);

  const combinedPrintable = `${headPrintable}\n${tailPrintable}`;
  const permissions = ANDROID_PERMISSIONS.filter((p) => combinedPrintable.includes(p));
  const packageName = findPackageName(headPrintable);

  return {
    fileName: file.name || "uploaded.apk",
    sizeBytes: file.size,
    sha256: sha256 || undefined,
    packageName,
    permissions,
    hasSigningCert,
    isValidZip,
    certificateSummary: !isValidZip
      ? "Not a valid Android APK/ZIP archive header"
      : certEntries.length
      ? `Found signing metadata (${certEntries.slice(0, 2).join(", ")})`
      : hasSigV2Block
      ? "APK Signature Scheme v2/v3 block detected"
      : "No Android signing certificate detected in archive",
  };
}
