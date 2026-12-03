import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { authErrorMessage } from '@/utils/authErrors';

// 로그인 화면: 이메일·비밀번호 칸과 [로그인] 버튼. 아래 글자 버튼으로 "회원가입"과 오갈 수 있다.
// 비밀번호 칸 아래 "비밀번호를 잊으셨나요?"를 누르면 이메일 칸만 있는 "비밀번호 찾기"가 된다.
//   onSignIn(email, password)  → { error }
//   onSignUp(email, password)  → { error, needsEmailConfirm }
//   onSendReset(email)         → { error }  재설정 메일 보내기
//   initialError               처음부터 보여 줄 오류 문구 (예: 메일 링크가 만료됨). 없으면 ''
// 수파베이스는 useAuth가 맡고, 이 화면은 입력과 안내 문구만 맡는다.
export default function LoginScreen({ onSignIn, onSignUp, onSendReset, initialError = '' }) {
  const [mode, setMode] = useState('signIn'); // 'signIn' 로그인 | 'signUp' 회원가입 | 'reset' 비밀번호 찾기
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState('');

  const isSignUp = mode === 'signUp';
  const isReset = mode === 'reset';

  // 화면 종류를 바꾼다. 입력한 이메일은 그대로 두고, 오류·안내 문구만 지운다
  const goTo = (next) => {
    setMode(next);
    setError('');
    setNotice('');
  };

  const submit = async (e) => {
    e.preventDefault(); // 폼을 보내면 브라우저가 화면을 새로 고치는 것을 막는다
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (isReset) {
        const result = await onSendReset(email.trim());
        if (result.error) setError(authErrorMessage(result.error));
        else {
          // 가입한 이메일인지 아닌지는 알려 주지 않는다 (남이 가입 여부를 알아내지 못하게)
          setNotice(`${email.trim()}로 가입했다면 비밀번호 재설정 메일이 가요. 메일의 링크를 눌러 새 비밀번호를 정해 주세요.`);
          setMode('signIn');
        }
      } else if (isSignUp) {
        const result = await onSignUp(email.trim(), password);
        if (result.error) setError(authErrorMessage(result.error));
        else if (result.needsEmailConfirm) {
          setNotice(`${email.trim()}로 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요.`);
          setMode('signIn');
        }
        // 확인 메일이 필요 없으면 바로 로그인되어 플래너 화면으로 넘어간다
      } else {
        const result = await onSignIn(email.trim(), password);
        if (result.error) setError(authErrorMessage(result.error));
      }
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const title = isReset ? '비밀번호 찾기' : isSignUp ? '회원가입' : '로그인';
  const submitLabel = isReset ? '재설정 메일 보내기' : title;
  const description = isReset
    ? '가입한 이메일을 적으면 비밀번호를 새로 정하는 링크를 보내 드려요.'
    : isSignUp ? '이메일과 비밀번호로 계정을 만들어요.' : '플래너를 쓰려면 로그인해 주세요.';

  return (
    // 화면 가운데에 흰 카드 하나. 바탕은 플래너의 기본 바탕(파랑)과 같다
    <main className="min-h-screen bg-background flex items-center justify-center px-4">
      <form
        onSubmit={submit}
        aria-labelledby="login-title"
        className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-lg flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1">
          <h1 id="login-title" className="text-xl font-bold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="text-sm font-semibold text-foreground">이메일</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-ring text-sm"
          />
        </div>

        {/* 비밀번호 찾기에서는 비밀번호 칸이 없다 */}
        {!isReset && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-sm font-semibold text-foreground">비밀번호</label>
            <input
              id="login-password"
              type="password"
              // 브라우저의 비밀번호 저장·자동 채우기가 로그인/가입을 구분하게 한다
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={isSignUp ? 'login-password-hint' : undefined}
              className="px-3 py-2 border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-ring text-sm"
            />
            {isSignUp && <p id="login-password-hint" className="text-xs text-muted-foreground">6자 이상</p>}
            {mode === 'signIn' && (
              <button type="button" onClick={() => goTo('reset')} className="self-end text-xs font-semibold text-primary hover:underline">
                비밀번호를 잊으셨나요?
              </button>
            )}
          </div>
        )}

        {/* 오류는 화면 낭독기가 바로 읽도록 role="alert", 안내는 role="status" */}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="text-sm text-success-text">{notice}</p>}

        <Button type="submit" disabled={busy} className="h-10 rounded-full font-semibold">
          {busy ? '잠시만요…' : submitLabel}
        </Button>

        <p className="text-sm text-muted-foreground text-center">
          {isReset ? '비밀번호가 생각났나요?' : isSignUp ? '이미 계정이 있나요?' : '처음이신가요?'}{' '}
          <button type="button" onClick={() => goTo(isSignUp || isReset ? 'signIn' : 'signUp')} className="font-semibold text-primary hover:underline">
            {isSignUp || isReset ? '로그인' : '회원가입'}
          </button>
        </p>
      </form>
    </main>
  );
}
