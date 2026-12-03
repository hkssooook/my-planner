import { LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import UserIcon from '../icons/UserIcon';

// 상단 바 맨 오른쪽의 프로필 버튼: 동그란 흰 버튼 안에 사람 아이콘.
//   마우스를 올리면  이메일이 툴팁(title)으로 보인다
//   누르면           펼침 상자(shadcn Popover)에 이메일과 [로그아웃]이 나온다.
//                    휴대폰에는 "마우스 올리기"가 없어서, 누르는 방법으로도 이메일을 볼 수 있게 했다
//   email      로그인한 사람의 이메일
//   onSignOut  [로그아웃]을 눌렀을 때 (App의 signOut: 저장 안 한 변경이 있으면 한 번 묻는다)
export default function ProfileMenu({ email, onSignOut }) {
  return (
    <Popover>
      {/* 다른 상단 바 버튼과 같은 높이(40px)의 동그라미 */}
      <PopoverTrigger
        aria-label={`계정 (${email})`}
        title={email}
        className="inline-flex size-10 items-center justify-center rounded-full bg-card text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserIcon className="size-5" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64">
        <div className="flex flex-col gap-0.5 px-1">
          <span className="text-xs text-muted-foreground">로그인한 계정</span>
          {/* 이메일이 길면 줄을 바꿔서라도 전부 보여 준다 */}
          <span className="break-all text-sm font-medium text-foreground">{email}</span>
        </div>
        <Button variant="secondary" className="h-9 w-full rounded-full" onClick={onSignOut}>
          <LogOut aria-hidden="true" />로그아웃
        </Button>
      </PopoverContent>
    </Popover>
  );
}
