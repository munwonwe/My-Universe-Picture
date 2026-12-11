# v1.0.0 검증 결과

Debian Cloud, Node 24.22.3, npm 11.19.1 및 시스템 Chromium에서 npm ci, lint, TypeScript 검사, 콘텐츠 검사, Vite 빌드, Vitest 3건과 Playwright 3건을 통과했다. dev 5173 및 preview 5174의 응답을 별도로 확인했다. npm audit 조회는 알려진 취약점 0건을 반환했다.

Playwright는 /My-Universe-Picture/ 하위의 실제 dist 파일만 읽는 정적 서버에서 실행했다. 이 서버에는 SPA 폴백이나 API가 없다. 게시글·갤러리 직접 링크와 새로고침, 검색·즐겨찾기, Markdown 이미지·코드 블록, 키보드 라이트박스, 스킨 저장·초기화, 저장소 차단 폴백, reduced-motion, 빗소리의 메뉴 이동 중 재생, 320~1920px 너비를 검증했다. 원본과 신규 미니룸·아바타 WebP 파일이 바이트 단위로 같음을 확인했다. 신규 데스크톱·모바일 홈과 갤러리 캡처를 검토했다.

원본 로컬 work의 HEAD는 dfd409c였으며 작업 트리는 깨끗했다. 원격 main 38eeada와 work dfd409c, 원본의 Private 상태는 전후 일치했다. 사용자 PC, Windows, Safari·Firefox, 원격 CI 및 실제 GitHub Pages 최초 배포는 검증하지 않았다.
