# 수파베이스 준비와 관리

로그인과 일정 저장은 수파베이스(Supabase)가 맡습니다. 이 문서는 처음 연결하는 방법, 데이터 모양, 운영할 때 알아 둘 것을 모은 곳입니다. 앱 소개와 실행 방법은 [README](../README.md)에 있습니다.

## 처음 한 번: 연결하기

무료 플랜으로 충분합니다.

1. [supabase.com](https://supabase.com)에서 프로젝트를 만듭니다. (지역은 Seoul 추천, "Enable automatic RLS"는 켜도 됩니다)
2. 대시보드 **SQL Editor → New query**에 [`supabase/schema.sql`](../supabase/schema.sql) 내용을 통째로 붙여 넣고 **Run**을 누릅니다. 일정 표(`planner_data`)와 "자기 데이터만 읽고 쓰기" 규칙이 만들어집니다. 여러 번 실행해도 괜찮습니다.
3. `.env.example`을 복사해 `.env`를 만들고(`cp .env.example .env`), 아래 두 줄을 채웁니다. 값은 대시보드 위쪽 **Connect** 버튼(또는 **Project Settings → Data API / API**)에 있습니다.
   ```
   VITE_SUPABASE_URL=https://프로젝트번호.supabase.co        # 대시보드 주소가 아니라 .supabase.co로 끝나는 주소
   VITE_SUPABASE_ANON_KEY=sb_publishable_...                 # anon public 또는 Publishable key
   ```
   - `service_role` / `secret` 키는 **넣지 않습니다.** 모든 잠금을 무시하는 관리자 키입니다.
   - `.env`는 git에 올라가지 않습니다. 값을 채팅이나 문서에 붙여 넣지 않습니다.
4. 비밀번호 재설정 메일을 쓰려면 **Authentication → URL Configuration**의 **Redirect URLs**에 앱을 여는 주소(예: `http://localhost:5173`, 배포한 주소)를 넣습니다. 메일의 링크를 누르면 이 주소로 돌아옵니다.
5. (선택) **Authentication → Sign In / Providers → Email**의 **Confirm email**이 켜져 있으면, 가입한 뒤 받은 메일의 링크를 눌러야 로그인할 수 있습니다. 혼자 시험할 때는 꺼 두면 편합니다.

## 데이터 모양

일정은 **`planner_data` 표 하나**에 **한 사람 = 한 줄**로 저장됩니다.

| 칸 | 담는 것 |
|---|---|
| `user_id` | 누구의 일정인지. 수파베이스가 관리하는 유저 표(`auth.users`)의 번호 |
| `events` (jsonb) | 기간·종일 일정 목록 `[{ id, title, start_date, end_date, color, todos? }]` |
| `time_blocks` (jsonb) | 날짜별 시간 일정 카드 `{ "2026-01-05": [{ id, start, end, content, color, is_important, todos? }] }` |
| `updated_at` | 마지막으로 저장한 시각 |

- **자기 줄만 읽고 쓸 수 있습니다.** 표에 RLS 규칙이 걸려 있어서, 로그인한 사람은 `user_id`가 자기 번호인 줄만 다룰 수 있고 로그인하지 않으면 아무것도 읽거나 쓸 수 없습니다.
- `저장`을 누르면 내 줄을 통째로 바꿉니다. 새 일정 패널의 `저장`과 삭제 `확인`은 바뀐 칸(`events` 또는 `time_blocks`)만 씁니다.
- 불러온 값의 모양이 이상하면 앱은 멈추지 않고 빈 일정으로 시작합니다.

## 운영할 때 알아 둘 것

- **가입한 사람 보기**: 대시보드 **Authentication → Users**. Table Editor는 기본으로 `public` 영역만 보여 줘서 유저 표가 나오지 않습니다. 비밀번호는 암호화되어 있어 볼 수 없습니다.
- **가입 막기**: 앱 주소를 아는 사람은 누구나 가입할 수 있습니다(남의 일정은 볼 수 없습니다). 정한 사람만 쓰게 하려면 **Authentication → Sign In / Providers**에서 "Allow new users to sign up"을 끄고, **Authentication → Users → Add user**로 직접 추가합니다.
- **무료 플랜**: 1주일 동안 쓰지 않으면 프로젝트가 잠시 멈춥니다. 데이터는 남고, 대시보드에서 Restore로 다시 켭니다. 자동 백업은 없습니다.
- **데모 계정 되돌리기**: [`supabase/demo-seed.sql`](../supabase/demo-seed.sql)을 SQL Editor에서 실행하면 데모 계정의 일정이 실행한 날 기준의 예시 일정으로 통째로 바뀝니다. 먼저 **Add user**로 데모 계정을 만들어 두어야 합니다.
