# 코드 읽기

content/posts의 Markdown을 수정하고 content:validate를 실행하면 scripts/content.ts가 헤더와 이미지를 검사하고 인덱스를 만든다. src/pages/Board.tsx는 그 데이터를 필터링하고 상세에서 react-markdown으로 그린다. 라우트의 # 이후 경로는 서버로 전송되지 않아 Pages에서 서브페이지 새로고침이 가능하다. src/features/preferences.ts의 저장 값은 개인 브라우저에만 남으며, 오디오는 공유 프레임에서 살아 있어 라우트 이동이 재생을 중단시키지 않는다.
