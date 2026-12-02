const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { RGBLuminanceSource, BinaryBitmap, HybridBinarizer, QRCodeReader } = require('@zxing/library');

function fixture(hasContext = true) {
  let pixels;
  const canvas = {
    width: 0, height: 0,
    getContext() {
      if (!hasContext) return null;
      pixels = new Uint8ClampedArray(this.width * this.height);
      return {
        fillStyle: '',
        fillRect(x, y, width, height) {
          const value = this.fillStyle === '#fff' ? 255 : 0;
          for (let row = y; row < y + height; row++) {
            pixels.fill(value, row * canvas.width + x, row * canvas.width + x + width);
          }
        },
      };
    },
    toDataURL(type) { assert.equal(type, 'image/png'); return 'data:image/png;test'; },
  };
  const filename = path.join(__dirname, '../src/modules/client/ai-assistant/utils/payosQr.ts');
  const context = { exports: {}, require, document: { createElement(tag) {
    assert.equal(tag, 'canvas'); return canvas;
  } } };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, context);
  return { render: context.exports.createPayosQrImage, decode() {
    const bitmap = new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(pixels, canvas.width, canvas.height)));
    return new QRCodeReader().decode(bitmap).getText();
  } };
}

test('the displayed QR decodes to exactly the PayOS payload, preserving reference and checksum', () => {
  // Public example from PayOS API documentation; this is not a real payment request.
  const payload = '00020101021238570010A000000727012700069704220113113366668888020899998888530370454061000005802VN62230819THANH TOAN DON HANG6304BE36';
  const qr = fixture();
  assert.equal(qr.render(payload), 'data:image/png;test');
  assert.equal(qr.decode(), payload);
});

test('empty QR data and unavailable canvas do not fabricate payment instructions', () => {
  assert.equal(fixture().render(''), '');
  assert.equal(fixture(false).render('payos-payload'), '');
});
