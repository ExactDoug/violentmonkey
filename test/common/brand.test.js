const { rebrandMessages } = require('../../scripts/brand');

test('uses the Exact Scripts display name even when upstream localizes its brand', () => {
  const data = {
    extName: { message: '暴力猴' },
    extDescription: { message: '管理用户脚本' },
    homepage: { message: 'https://violentmonkey.github.io/' },
  };
  expect(rebrandMessages(data, 'zh_CN')).toBe(1);
  expect(data.extName.message).toBe('Exact Scripts');
  expect(data.extDescription.message).toBe('管理用户脚本');
  expect(data.homepage.message).toBe('https://violentmonkey.github.io/');
  expect(rebrandMessages(data, 'zh_CN')).toBe(0);
});

test('rebrands prose that touches a link in languages without spaces', () => {
  const before = 'chrome://extensionsでViolentmonkeyの「詳細」を開き、<a href="https://example.com/a">一覧</a>を参照';
  const data = { note: { message: before } };
  expect(rebrandMessages(data, 'ja')).toBe(1);
  expect(data.note.message).toBe(before.replace('Violentmonkey', 'Exact Scripts'));
});

test.each([
  'See https://example.com/Violentmonkey/issues for help',
  'Violentmonkey.github.io',
  '<a href="https://example.com/?q=Violentmonkey">link</a>',
  '詳細はhttps://example.com/Violentmonkeyを参照',
])('refuses to rewrite the name inside a link: %s', message => {
  expect(() => rebrandMessages({ note: { message } }, 'en')).toThrow('refusing to rewrite');
});
