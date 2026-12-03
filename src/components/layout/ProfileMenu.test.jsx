import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProfileMenu from './ProfileMenu';

describe('ProfileMenu (상단 바 프로필 버튼)', () => {
  it('처음에는 사람 아이콘 버튼만 보이고, 마우스를 올리면 이메일이 툴팁으로 나온다', () => {
    render(<ProfileMenu email="me@example.com" onSignOut={() => {}} />);
    const button = screen.getByRole('button', { name: '계정 (me@example.com)' });
    expect(button).toHaveAttribute('title', 'me@example.com');
    expect(screen.queryByRole('button', { name: '로그아웃' })).toBeNull();
  });

  it('누르면 이메일과 [로그아웃]이 나오고, [로그아웃]을 누르면 onSignOut이 불린다', async () => {
    const user = userEvent.setup();
    const onSignOut = vi.fn();
    render(<ProfileMenu email="me@example.com" onSignOut={onSignOut} />);
    await user.click(screen.getByRole('button', { name: '계정 (me@example.com)' }));
    expect(screen.getByText('me@example.com')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '로그아웃' }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});
