// Amplitude(사용 기록 도구) 설정.
// 개인 일정이 밖으로 나가지 않게, 분석 기능만 켠다:
// - 화면 녹화(Session Replay)는 넣지 않는다 (createInstance().init은 분석만 시작한다)
// - 자동 수집(클릭한 글자·페이지 이동 등)은 끈다
// - Amplitude 대시보드 설정으로 다시 켜지지 않게, 원격 설정도 받아 오지 않는다
// 기록하는 것은 코드에서 amplitude.track(...)으로 직접 보내는 것뿐이다.
import { createInstance } from '@amplitude/unified';

export const amplitude = createInstance();

// 내 컴퓨터에서 개발하며 여는 주소들. 여기서는 아무 기록도 보내지 않는다.
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

export function initAnalytics() {
  const apiKey = import.meta.env.VITE_AMPLITUDE_API_KEY;
  if (!apiKey) {
    console.error('[amplitude] VITE_AMPLITUDE_API_KEY is not set — no events will be sent');
    return;
  }
  // 두 번째 자리는 사용자 아이디다. 비워 두고(undefined) 설정은 세 번째 자리에 넣어야 적용된다.
  amplitude.init(apiKey, undefined, {
    serverZone: 'US',
    autocapture: false,
    remoteConfig: { fetchRemoteConfig: false },
    // 내 컴퓨터에서 열었으면 전송을 끈다. 아래와 다른 파일의 track(...)이 모두 나가지 않는다.
    optOut: LOCAL_HOSTS.includes(window.location.hostname),
  });
  // 방문 수를 세기 위한 기록. 페이지 주소·제목 없이 "앱을 열었다"는 사실만 보낸다.
  amplitude.track('App Opened');
}
