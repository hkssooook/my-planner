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

// 앱을 새로 연 것처럼 설정을 처음부터 켜고, 일정 저장까지 한 번 한 뒤 나간 기록을 돌려준다.
async function openAppAndSave() {
  requests.length = 0;
  vi.resetModules();
  const { amplitude, initAnalytics } = await import('./analytics');
  initAnalytics();
  amplitude.track('Schedule Created');
  await new Promise((resolve) => setTimeout(resolve, 1500));
  await amplitude.flush().promise;
  return requests.filter((r) => r.body).flatMap((r) => JSON.parse(r.body).events ?? []);
}

test('내 컴퓨터(localhost)에서 열면 아무 기록도 나가지 않는다', async () => {
  // 시험 환경의 주소는 localhost다
  expect(await openAppAndSave()).toEqual([]);
});

test('배포 주소에서는 앱 열림과 직접 보낸 이벤트만 나가고, 자동 수집과 원격 설정은 꺼져 있다', async () => {
  vi.stubGlobal('location', new URL('https://planner.example/'));
  const events = await openAppAndSave();

  expect(events.map((e) => e.event_type)).toEqual(['App Opened', 'Schedule Created']);
  expect(events[0].user_id).toBeUndefined();
  expect(requests.filter((r) => r.url.includes('/config/'))).toEqual([]);
});
