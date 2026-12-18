// One bounded external image smoke check. This does not download/store/vendor artwork.
const url = 'https://images.ygoprodeck.com/images/cards/89631139.jpg';
const started = Date.now();
const response = await fetch(url, {
  headers: { accept: 'image/jpeg' },
  signal: AbortSignal.timeout(8000),
  redirect: 'error',
});
if (!response.ok) throw new Error(`Card image request returned HTTP ${response.status}`);
const contentType = response.headers.get('content-type') ?? '';
if (!/^image\/jpeg(?:;|$)/i.test(contentType)) {
  await response.body?.cancel();
  throw new Error(`Unexpected card image content type: ${contentType || '(missing)'}`);
}
const bytes = Buffer.from(await response.arrayBuffer());
if (bytes.length < 4 || bytes.length > 2 * 1024 * 1024) {
  throw new Error(`Card image byte length outside the 4 B–2 MiB smoke bound: ${bytes.length}`);
}

function jpegDimensions(data) {
  if (data[0] !== 0xff || data[1] !== 0xd8) throw new Error('Response is not a JPEG stream');
  let offset = 2;
  while (offset + 9 < data.length) {
    if (data[offset] !== 0xff) { offset++; continue; }
    while (data[offset] === 0xff) offset++;
    const marker = data[offset++];
    if (marker === 0xd9 || marker === 0xda) break;
    if (offset + 2 > data.length) break;
    const length = data.readUInt16BE(offset);
    if (length < 2 || offset + length > data.length) break;
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      return { height: data.readUInt16BE(offset + 3), width: data.readUInt16BE(offset + 5) };
    }
    offset += length;
  }
  throw new Error('JPEG dimensions could not be read from the response');
}

const dimensions = jpegDimensions(bytes);
if (dimensions.width < 100 || dimensions.height < 100) {
  throw new Error(`Unexpectedly small card image: ${dimensions.width}x${dimensions.height}`);
}
console.log(JSON.stringify({
  status: 'passed',
  request_count: 1,
  url,
  http_status: response.status,
  content_type: contentType,
  bytes: bytes.length,
  dimensions,
  elapsed_ms: Date.now() - started,
  stored_or_vendored: false,
  licensing_review: 'not performed',
  cors_review: 'not tested by Node fetch; browser CORS remains a separate check',
}, null, 2));
