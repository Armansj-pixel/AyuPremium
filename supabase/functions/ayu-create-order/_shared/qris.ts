type Tag = { id: string; value: string };

export function crc16(input: string): string {
  let crc = 0xffff;
  const bytes = new TextEncoder().encode(input);
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function parseTlv(input: string): Tag[] {
  const tags: Tag[] = [];
  let offset = 0;
  while (offset < input.length) {
    if (offset + 4 > input.length) throw new Error("QRIS TLV header incomplete");
    const id = input.slice(offset, offset + 2);
    const lengthText = input.slice(offset + 2, offset + 4);
    if (!/^\d{2}$/.test(id) || !/^\d{2}$/.test(lengthText)) throw new Error("QRIS TLV header invalid");
    const length = Number(lengthText);
    const value = input.slice(offset + 4, offset + 4 + length);
    if (value.length !== length) throw new Error("QRIS TLV value truncated");
    tags.push({ id, value });
    offset += 4 + length;
  }
  return tags;
}

function encodeTag(tag: Tag): string {
  const byteLength = new TextEncoder().encode(tag.value).length;
  if (byteLength > 99) throw new Error("QRIS TLV value too long");
  if (byteLength !== tag.value.length) throw new Error("QRIS contains non-ASCII TLV data");
  return tag.id + String(byteLength).padStart(2, "0") + tag.value;
}

export function toDynamicQris(staticQris: string, amount: number): string {
  const input = staticQris.normalize("NFKC").trim();
  if (!/^\d{4}/.test(input) || input.slice(-8, -4) !== "6304") throw new Error("QRIS source format invalid");
  const sourceBody = input.slice(0, -4);
  if (crc16(sourceBody) !== input.slice(-4).toUpperCase()) throw new Error("QRIS source CRC mismatch");
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error("Invalid QRIS amount");
  const tags = parseTlv(input.slice(0, -8)).filter(tag => !["54", "55", "56", "57", "63"].includes(tag.id));
  const method = tags.find(tag => tag.id === "01");
  if (!method) throw new Error("QRIS tag 01 missing");
  method.value = "12";
  tags.push({ id: "54", value: String(amount) });
  tags.sort((a, b) => Number(a.id) - Number(b.id));
  const body = tags.map(encodeTag).join("") + "6304";
  const dynamic = body + crc16(body);
  if (dynamic.slice(-8, -4) !== "6304" || crc16(dynamic.slice(0, -4)) !== dynamic.slice(-4)) throw new Error("Generated QRIS CRC validation failed");
  const decoded = parseTlv(dynamic.slice(0, -8));
  if (!decoded.some(tag => tag.id === "01" && tag.value === "12")) throw new Error("Generated QRIS method validation failed");
  if (!decoded.some(tag => tag.id === "54" && tag.value === String(amount))) throw new Error("Generated QRIS amount validation failed");
  return dynamic;
}
