-- 데모 계정의 플래너를 "처음 상태"로 채운다. (되돌리기용)
-- 수파베이스 대시보드 → SQL Editor → New query에 이 파일 내용을 통째로 붙여 넣고 Run을 누른다.
-- 여러 번 실행해도 된다. 실행할 때마다 데모 계정의 줄을 아래 내용으로 통째로 바꾼다.
-- (방문자가 일정을 지우거나 바꿔 놓았어도, 다시 실행하면 원래대로 돌아온다)
--
-- 먼저 할 일: Authentication → Users → Add user로 데모 계정을 만든다. (Auto Confirm User 체크)
-- 그 이메일이 아래 demo_email과 다르면 아래 한 줄만 고친다.
--
-- 날짜는 "실행한 날(한국 시간)"을 기준으로 만든다. 그래서 언제 실행해도 이번 주 일정처럼 보인다.
--   d0 = 오늘, d1 = 내일, d_1 = 어제 …
-- 데이터 모양은 schema.sql 맨 위 설명과 같다.
--   events      기간·종일 일정 [{ id(숫자), title, start_date, end_date, color, todos? }]
--   time_blocks 날짜별 시간 카드 { 'YYYY-MM-DD': [{ id(글자), start, end, content, color, is_important, todos? }] }
--   todos       [{ id, text, done }]
-- 색은 src/constants/colors.js의 5가지 중에서 고른다.
--   블루 #8DA5FD · 퍼플 #B493FC · 핑크 #FD8AEB · 앰버 #FDCA59 · 민트 #7AC4A4

do $$
declare
  demo_email text := 'demo@my-planner.app';  -- ← 데모 계정 이메일
  demo_id uuid;

  -- 수파베이스 서버 시계는 영국 시간(UTC)이라, 한국 시간으로 바꿔서 "오늘"을 정한다.
  today date := (now() at time zone 'Asia/Seoul')::date;
  d_1 text := to_char(today - 1, 'YYYY-MM-DD');
  d0  text := to_char(today,     'YYYY-MM-DD');
  d1  text := to_char(today + 1, 'YYYY-MM-DD');
  d2  text := to_char(today + 2, 'YYYY-MM-DD');
  d3  text := to_char(today + 3, 'YYYY-MM-DD');
  d4  text := to_char(today + 4, 'YYYY-MM-DD');
  d5  text := to_char(today + 5, 'YYYY-MM-DD');
  d7  text := to_char(today + 7, 'YYYY-MM-DD');
  d10 text := to_char(today + 10, 'YYYY-MM-DD');
begin
  -- 이메일로 데모 계정의 번호(user_id)를 찾는다. 없으면 여기서 멈추고 알려 준다.
  select id into demo_id from auth.users where email = demo_email;
  if demo_id is null then
    raise exception '데모 계정(%)을 찾지 못했다. Authentication → Users에서 먼저 만들거나, demo_email을 고친다.', demo_email;
  end if;

  insert into public.planner_data (user_id, events, time_blocks, updated_at)
  values (
    demo_id,

    -- 기간·종일 일정
    -- id는 앱이 Date.now()(아주 큰 숫자)로 만들므로, 작은 숫자를 쓰면 새로 만든 일정과 겹치지 않는다.
    jsonb_build_array(
      jsonb_build_object('id', 1001, 'title', '블로그 리뉴얼 프로젝트', 'start_date', d_1, 'end_date', d4, 'color', '#B493FC',
        'todos', jsonb_build_array(
          jsonb_build_object('id', gen_random_uuid()::text, 'text', '디자인 시안 고르기', 'done', true),
          jsonb_build_object('id', gen_random_uuid()::text, 'text', '글 5개 옮기기', 'done', false),
          jsonb_build_object('id', gen_random_uuid()::text, 'text', '도메인 연결', 'done', false))),
      jsonb_build_object('id', 1002, 'title', '제주 여행', 'start_date', d3, 'end_date', d5, 'color', '#7AC4A4',
        'todos', jsonb_build_array(
          jsonb_build_object('id', gen_random_uuid()::text, 'text', '항공권 예약', 'done', true),
          jsonb_build_object('id', gen_random_uuid()::text, 'text', '렌터카 예약', 'done', false))),
      jsonb_build_object('id', 1003, 'title', '엄마 생신', 'start_date', d7, 'end_date', d7, 'color', '#FD8AEB'),
      jsonb_build_object('id', 1004, 'title', '독서 모임', 'start_date', d10, 'end_date', d10, 'color', '#FDCA59')
    ),

    -- 날짜별 시간 카드
    jsonb_build_object(
      d_1, jsonb_build_array(
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '09:00', 'end', '10:00', 'content', '헬스장', 'color', '#7AC4A4', 'is_important', false),
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '14:00', 'end', '15:30', 'content', '기획 회의', 'color', '#8DA5FD', 'is_important', false,
          'todos', jsonb_build_array(
            jsonb_build_object('id', gen_random_uuid()::text, 'text', '회의록 공유', 'done', true)))
      ),
      d0, jsonb_build_array(
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '07:30', 'end', '08:30', 'content', '아침 러닝', 'color', '#7AC4A4', 'is_important', false),
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '10:00', 'end', '11:00', 'content', '팀 주간 회의', 'color', '#8DA5FD', 'is_important', true,
          'todos', jsonb_build_array(
            jsonb_build_object('id', gen_random_uuid()::text, 'text', '안건 정리', 'done', true),
            jsonb_build_object('id', gen_random_uuid()::text, 'text', '자료 출력', 'done', false))),
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '12:30', 'end', '13:30', 'content', '점심 약속 (지수)', 'color', '#FD8AEB', 'is_important', false),
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '19:00', 'end', '21:00', 'content', '코딩 공부', 'color', '#B493FC', 'is_important', false)
      ),
      d1, jsonb_build_array(
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '09:00', 'end', '12:00', 'content', '집중 작업 시간', 'color', '#B493FC', 'is_important', true),
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '15:00', 'end', '16:00', 'content', '치과', 'color', '#FDCA59', 'is_important', false)
      ),
      d2, jsonb_build_array(
        jsonb_build_object('id', gen_random_uuid()::text, 'start', '18:30', 'end', '20:00', 'content', '요가', 'color', '#7AC4A4', 'is_important', false)
      )
    ),

    now()
  )
  -- 이미 데모 계정의 줄이 있으면, 새로 만들지 않고 위 내용으로 통째로 바꾼다. (= 되돌리기)
  on conflict (user_id) do update
    set events = excluded.events,
        time_blocks = excluded.time_blocks,
        updated_at = now();

  raise notice '데모 데이터를 % 기준으로 채웠다.', d0;
end $$;
