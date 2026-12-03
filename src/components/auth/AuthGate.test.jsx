import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AuthGate from './AuthGate';

// 진짜 수파베이스 대신 쓰는 가짜. 로그인·가입 결과를 시험마다 정할 수 있다.
//   session      처음에 기억된 로그인 (null이면 로그인 안 함)
//   signInResult, signUpResult, resetResult, updateResult   수파베이스가 돌려줄 값
// 돌려준 client.emit(event, session)으로 수파베이스의 신호(예: 'PASSWORD_RECOVERY')를 흉내 낼 수 있다.
function fakeClient({ session = null, signInResult, signUpResult, resetResult, updateResult } = {}) {
  let listener = () => {};
  const notify = (next) => listener(next ? 'SIGNED_IN' : 'SIGNED_OUT', next);
  const client = {
    auth: {
      getSession: vi.fn(async () => ({ data: { session } })),
      onAuthStateChange: vi.fn((callback) => {
        listener = callback;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
      signInWithPassword: vi.fn(async () => {
        if (signInResult?.data?.session) notify(signInResult.data.session);
        return signInResult ?? { data: {}, error: null };
      }),
      signUp: vi.fn(async () => {
        if (signUpResult?.data?.session) notify(signUpResult.data.session);
        return signUpResult ?? { data: {}, error: null };
      }),
      signOut: vi.fn(async () => { notify(null); return { error: null }; }),
      resetPasswordForEmail: vi.fn(async () => resetResult ?? { data: {}, error: null }),
      updateUser: vi.fn(async () => updateResult ?? { data: {}, error: null }),
    },
    emit: (event, next) => listener(event, next),
  };
  return client;
}

const session = { user: { email: 'me@example.com', identities: [{}] } };
const planner = ({ email, onSignOut }) => (
  <div>
    <p>플래너: {email}</p>
    <button onClick={onSignOut}>로그아웃</button>
  </div>
);

async function fillAndSubmit(user, buttonName) {
  await user.type(screen.getByLabelText('이메일'), 'me@example.com');
  await user.type(screen.getByLabelText('비밀번호'), 'secret123');
  await user.click(screen.getByRole('button', { name: buttonName }));
}

describe('AuthGate: 로그인 문지기', () => {
  it('연결 정보가 없으면 .env를 채우라고 알려 준다', () => {
    render(<AuthGate client={null}>{planner}</AuthGate>);
    expect(screen.getByRole('status')).toHaveTextContent('VITE_SUPABASE_URL');
  });

  it('로그인 안 했으면 로그인 화면, 기억된 로그인이 있으면 바로 플래너', async () => {
    const { unmount } = render(<AuthGate client={fakeClient()}>{planner}</AuthGate>);
    expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument();
    unmount();

    render(<AuthGate client={fakeClient({ session })}>{planner}</AuthGate>);
    expect(await screen.findByText('플래너: me@example.com')).toBeInTheDocument();
  });

  it('이메일·비밀번호로 로그인하면 플래너가 보이고, 로그아웃하면 로그인 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    const client = fakeClient({ signInResult: { data: { session }, error: null } });
    render(<AuthGate client={client}>{planner}</AuthGate>);

    await screen.findByRole('heading', { name: '로그인' });
    await fillAndSubmit(user, '로그인');
    expect(client.auth.signInWithPassword).toHaveBeenCalledWith({ email: 'me@example.com', password: 'secret123' });
    expect(await screen.findByText('플래너: me@example.com')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '로그아웃' }));
    expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument();
  });

  it('비밀번호가 틀리면 한국어로 알려 준다', async () => {
    const user = userEvent.setup();
    const client = fakeClient({ signInResult: { data: {}, error: { code: 'invalid_credentials' } } });
    render(<AuthGate client={client}>{planner}</AuthGate>);

    await screen.findByRole('heading', { name: '로그인' });
    await fillAndSubmit(user, '로그인');
    expect(await screen.findByRole('alert')).toHaveTextContent('이메일이나 비밀번호가 맞지 않아요.');
  });

  it('회원가입: 확인 메일이 필요하면 안내하고 로그인 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    const client = fakeClient({ signUpResult: { data: { user: { identities: [{}] }, session: null }, error: null } });
    render(<AuthGate client={client}>{planner}</AuthGate>);

    await user.click(await screen.findByRole('button', { name: '회원가입' }));
    expect(screen.getByRole('heading', { name: '회원가입' })).toBeInTheDocument();
    await fillAndSubmit(user, '회원가입');

    expect(await screen.findByRole('status')).toHaveTextContent('확인 메일을 보냈어요');
    expect(screen.getByRole('heading', { name: '로그인' })).toBeInTheDocument();
  });

  it('회원가입: 이미 가입한 이메일이면 로그인하라고 알려 준다', async () => {
    const user = userEvent.setup();
    const client = fakeClient({ signUpResult: { data: { user: { identities: [] }, session: null }, error: null } });
    render(<AuthGate client={client}>{planner}</AuthGate>);

    await user.click(await screen.findByRole('button', { name: '회원가입' }));
    await fillAndSubmit(user, '회원가입');
    expect(await screen.findByRole('alert')).toHaveTextContent('이미 가입한 이메일');
  });

  it('비밀번호 찾기: 이메일만 적어 재설정 메일을 보내고, 가입 여부와 상관없는 안내를 보여 준 뒤 로그인 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    const client = fakeClient();
    render(<AuthGate client={client}>{planner}</AuthGate>);

    await user.click(await screen.findByRole('button', { name: '비밀번호를 잊으셨나요?' }));
    expect(screen.getByRole('heading', { name: '비밀번호 찾기' })).toBeInTheDocument();
    expect(screen.queryByLabelText('비밀번호')).toBeNull(); // 이메일 칸만 있다

    await user.type(screen.getByLabelText('이메일'), 'me@example.com');
    await user.click(screen.getByRole('button', { name: '재설정 메일 보내기' }));
    expect(client.auth.resetPasswordForEmail).toHaveBeenCalledWith('me@example.com', { redirectTo: window.location.origin });
    expect(await screen.findByRole('status')).toHaveTextContent('가입했다면 비밀번호 재설정 메일이 가요');
    expect(screen.getByRole('heading', { name: '로그인' })).toBeInTheDocument();
  });

  it('비밀번호 찾기에서 "로그인"을 누르면 로그인 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    render(<AuthGate client={fakeClient()}>{planner}</AuthGate>);
    await user.click(await screen.findByRole('button', { name: '비밀번호를 잊으셨나요?' }));
    await user.click(screen.getByRole('button', { name: '로그인' }));
    expect(screen.getByRole('heading', { name: '로그인' })).toBeInTheDocument();
  });

  it('재설정 링크로 들어오면 "새 비밀번호 정하기"가 나오고, 저장하면 플래너로 들어간다', async () => {
    const user = userEvent.setup();
    const client = fakeClient();
    render(<AuthGate client={client}>{planner}</AuthGate>);
    await screen.findByRole('heading', { name: '로그인' });

    act(() => client.emit('PASSWORD_RECOVERY', session));
    expect(await screen.findByRole('heading', { name: '새 비밀번호 정하기' })).toBeInTheDocument();
    expect(screen.queryByText('플래너: me@example.com')).toBeNull();

    await user.type(screen.getByLabelText('새 비밀번호'), 'newpass123');
    await user.type(screen.getByLabelText('새 비밀번호 확인'), 'newpass123');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(client.auth.updateUser).toHaveBeenCalledWith({ password: 'newpass123' });
    expect(await screen.findByText('플래너: me@example.com')).toBeInTheDocument();
  });

  it('새 비밀번호 두 칸이 다르면 저장하지 않고 알려 준다', async () => {
    const user = userEvent.setup();
    const client = fakeClient({ session });
    render(<AuthGate client={client}>{planner}</AuthGate>);
    await screen.findByText('플래너: me@example.com');

    act(() => client.emit('PASSWORD_RECOVERY', session));
    await user.type(await screen.findByLabelText('새 비밀번호'), 'newpass123');
    await user.type(screen.getByLabelText('새 비밀번호 확인'), 'newpass456');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(screen.getByRole('alert')).toHaveTextContent('두 비밀번호가 서로 달라요');
    expect(client.auth.updateUser).not.toHaveBeenCalled();
  });

  it('새 비밀번호가 예전과 같으면 한국어로 알려 주고 화면에 남는다', async () => {
    const user = userEvent.setup();
    const client = fakeClient({ session, updateResult: { data: {}, error: { code: 'same_password' } } });
    render(<AuthGate client={client}>{planner}</AuthGate>);
    await screen.findByText('플래너: me@example.com');

    act(() => client.emit('PASSWORD_RECOVERY', session));
    await user.type(await screen.findByLabelText('새 비밀번호'), 'oldpass123');
    await user.type(screen.getByLabelText('새 비밀번호 확인'), 'oldpass123');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('지금 비밀번호와 같아요');
    expect(screen.getByRole('heading', { name: '새 비밀번호 정하기' })).toBeInTheDocument();
  });

  it('만료된 메일 링크로 돌아오면 로그인 화면에 이유를 알려 주고, 주소에서 오류를 지운다', async () => {
    window.history.replaceState(null, '', '/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid');
    render(<AuthGate client={fakeClient()}>{planner}</AuthGate>);
    expect(await screen.findByRole('alert')).toHaveTextContent('메일의 링크가 만료됐거나 이미 쓰였어요');
    expect(window.location.hash).toBe('');
  });
});
