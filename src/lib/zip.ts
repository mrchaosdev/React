const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = TABLE[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Plain, uncompressed zip. The big files are webp and glb, which would not get smaller anyway. */
export function makeZip(files: { path: string; data: Uint8Array | string }[]): Blob {
  const encoder = new TextEncoder();
  const body: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  for (const { path, data } of files) {
    const name = encoder.encode(path);
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    const crc = crc32(bytes);
    const header = (central: boolean) => {
      const view = new DataView(new ArrayBuffer(central ? 46 : 30));
      const at = central ? 2 : 0;
      view.setUint32(0, central ? 0x02014b50 : 0x04034b50, true);
      if (central) view.setUint16(4, 20, true);
      view.setUint16(4 + at, 20, true);
      view.setUint16(6 + at, 0x0800, true); // names are UTF-8
      view.setUint16(12 + at, 0x21, true); // 1 January 1980, the earliest date a zip can hold
      view.setUint32(14 + at, crc, true);
      view.setUint32(18 + at, bytes.length, true);
      view.setUint32(22 + at, bytes.length, true);
      view.setUint16(26 + at, name.length, true);
      if (central) view.setUint32(42, offset, true);
      return new Uint8Array(view.buffer);
    };
    directory.push(header(true), name);
    const local = header(false);
    body.push(local, name, bytes);
    offset += local.length + name.length + bytes.length;
  }
  const size = directory.reduce((sum, part) => sum + part.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...body, ...directory, end.buffer] as BlobPart[], { type: "application/zip" });
}
