import { afterAll, beforeAll, expect, test, vi } from 'vitest';

// 실제 Amplitude 부품을 켜고, 밖으로 나가려는 요청을 가로채서 확인한다. (진짜로 보내지는 않는다)
const requests = [];

beforeAll(() => {
  vi.stubEnv('VITE_AMPLITUDE_API_KEY', 'test-key');
  vi.stubGlobal('fetch', vi.fn(async (url, options) => {
    requests.push({ url: String(url), body: options?.body });
    return new Response(JSON.stringify({ code: 200 }), { status: 200 });
  }));
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('앱 열림과 직접 보낸 이벤트만 나가고, 자동 수집과 원격 설정은 꺼져 있다', async () => {
  const { amplitude, initAnalytics } = await import('./analytics');
  initAnalytics();
  amplitude.track('Schedule Created');
  await new Promise((resolve) => setTimeout(resolve, 1500));
  await amplitude.flush().promise;

  const events = requests.filter((r) => r.body).flatMap((r) => JSON.parse(r.body).events ?? []);
  expect(events.map((e) => e.event_type)).toEqual(['App Opened', 'Schedule Created']);
  expect(events[0].user_id).toBeUndefined();
  expect(requests.filter((r) => r.url.includes('/config/'))).toEqual([]);
});
