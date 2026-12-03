import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { authErrorMessage } from '@/utils/authErrors';

// "새 비밀번호 정하기" 화면: 비밀번호 재설정 메일의 링크로 들어왔을 때 AuthGate가 보여 준다.
// 새 비밀번호를 두 번 적고(같아야 한다) [저장]을 누르면 바뀌고, 바로 플래너로 들어간다.
//   email                  재설정하는 계정의 이메일 (안내 문구에 보여 준다)
//   onUpdatePassword(pw)   → { error }   (useAuth의 updatePassword)
// 모양은 로그인 화면(LoginScreen)과 같은 흰 카드다.
export default function ResetPasswordScreen({ email, onUpdatePassword }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    // 두 칸이 다르면 수파베이스에 보내지 않고 바로 알려 준다
    if (password !== confirm) {
      setError('두 비밀번호가 서로 달라요. 같게 적어 주세요.');
      return;
    }
    setBusy(true);
    try {
      const result = await onUpdatePassword(password);
      // 성공하면 AuthGate가 플래너로 넘겨 주므로, 여기서는 실패만 알려 준다
      if (result.error) setError(authErrorMessage(result.error));
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const inputClass = 'px-3 py-2 border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-ring text-sm';

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4">
      <form
        onSubmit={submit}
        aria-labelledby="reset-title"
        className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-lg flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1">
          <h1 id="reset-title" className="text-xl font-bold text-foreground">새 비밀번호 정하기</h1>
          <p className="text-sm text-muted-foreground break-all">{email} 계정의 비밀번호를 새로 정해요.</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reset-password" className="text-sm font-semibold text-foreground">새 비밀번호</label>
          <input
            id="reset-password" type="password" autoComplete="new-password" required minLength={6}
            value={password} onChange={(e) => setPassword(e.target.value)}
            aria-describedby="reset-password-hint" className={inputClass}
          />
          <p id="reset-password-hint" className="text-xs text-muted-foreground">6자 이상</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reset-confirm" className="text-sm font-semibold text-foreground">새 비밀번호 확인</label>
          <input
            id="reset-confirm" type="password" autoComplete="new-password" required minLength={6}
            value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass}
          />
        </div>

        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

        <Button type="submit" disabled={busy} className="h-10 rounded-full font-semibold">
          {busy ? '잠시만요…' : '저장'}
        </Button>
      </form>
    </main>
  );
}
