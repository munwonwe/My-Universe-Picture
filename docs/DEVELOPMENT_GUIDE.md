# 개발 가이드

README의 Windows 명령으로 개발한다. VS Code와 GitHub Desktop에서 원본이 아닌 My-Universe-Picture를 열었는지 먼저 확인한다. 영역 변경은 루트 AGENTS.md와 해당 위치의 AGENTS.md 순서로 확인한다.

- 콘텐츠만 수정할 때는 content 및 public을 편집하고 `npm.cmd run content:validate`를 실행한다. 실행 중이면 생산한 인덱스를 Vite가 읽어 반영한다.
- 미니룸은 src/pages/Home.tsx, src/styles/home.css, design 문서를 함께 확인한다. 기존 그래픽은 public에 있다.
- 게시판 UI는 src/pages/Board.tsx, 사진은 src/pages/Gallery.tsx, 브라우저 설정과 오디오는 src/features에 둔다.
- 예를 들어 Codex에 “content/posts에 공개 예시 글 한 건을 추가하고 콘텐츠 검증만 실행”처럼 수정 범위와 검증 조건을 지정한다.

새 디렉터리에서 Node·npm 버전을 확인하고 `npm.cmd ci`를 사용한다. 브라우저 데이터는 복제에 따라오지 않는다. CI의 Linux와 Windows에서 빌드와 브라우저 테스트를 실행하도록 구성했다.
