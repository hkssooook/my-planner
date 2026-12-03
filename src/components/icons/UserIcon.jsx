// 프로필 버튼의 사람 아이콘 (머리 동그라미 + 어깨). 색은 쓰는 쪽의 글자색(currentColor)을 따른다.
// 그림만으로는 화면 낭독기가 뜻을 모르므로, 쓰는 쪽(버튼)에 "계정" 같은 이름(aria-label)을 붙인다.
// className 등 다른 값은 그대로 svg에 넘긴다. 예: <UserIcon className="size-6" />
const UserIcon = (props) => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </g>
  </svg>
);

export default UserIcon;
