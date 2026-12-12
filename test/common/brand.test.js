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
