import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('uses the current DeepSeek Flash Chat Completions contract in non-thinking mode', async () => {
  vi.stubEnv('DEEPSEEK_API_KEY', 'test-deepseek-key');
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
    Response.json({ choices: [{ message: { content: '{"slides":[]}' } }] }),
  );
  vi.stubGlobal('fetch', fetchMock);
  const { callDeepSeek } = await import('@/lib/deepseek-client');
  const messages = [{ role: 'user' as const, content: '生成 PPT 大纲' }];

  await expect(callDeepSeek(messages)).resolves.toBe('{"slides":[]}');
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('https://api.deepseek.com/chat/completions');
  expect(init?.method).toBe('POST');
  expect(JSON.parse(String(init?.body))).toMatchObject({
    model: 'deepseek-flash',
    thinking: { type: 'disabled' },
    messages,
  });
});
