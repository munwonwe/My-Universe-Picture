# My-Universe-Picture · 비 오는 다락방

My-Universe의 미니룸을 GitHub Pages에서 운영하는 독립 정적 버전입니다. 홈과 주인장, 정적 게시판·갤러리를 제공하며 브라우저마다 스킨, 환경음, 즐겨찾기, 최근 읽은 글이 저장됩니다. Express와 SQLite 없이 정적 파일만 사용합니다.

## PowerShell / VS Code

Node.js 24.22.3과 npm 11.19.1 기준입니다. 승인된 소스가 원격에 올라간 뒤 GitHub Desktop에서는 **File → Clone repository → URL**에 `https://github.com/munwonwe/My-Universe-Picture.git`을 입력합니다. 기존 My-Universe와 다른 로컬 폴더로 복제하세요. 테스트 전에 Chromium을 설치합니다.

```powershell
npm.cmd ci
npm.cmd run dev
# 개발 서버를 별도 터미널에서 종료하거나, 진행 중인 터미널과 분리하여 실행
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run preview
```

개발 주소는 `http://localhost:5173/My-Universe-Picture/`, Preview 주소는 `http://localhost:5174/My-Universe-Picture/`입니다. VS Code는 저장소 루트를 열고 **Tasks: Run Task → Rainy Attic Static 개발 서버** 또는 내장 터미널의 `npm.cmd run dev`를 사용합니다. 서버가 실행되면 **Run and Debug → Rainy Attic Static (Edge)**로 디버깅할 수 있습니다.

- [콘텐츠 편집](docs/CONTENT_GUIDE.md) · [개발 가이드](docs/DEVELOPMENT_GUIDE.md) · [아키텍처](docs/ARCHITECTURE.md)
- [GitHub Pages 배포](docs/DEPLOYMENT_GUIDE.md) · [원본 대응](docs/SOURCE_MAPPING.md) · [기능 비교](docs/FEATURE_MATRIX.md) · [테스트](docs/TEST_REPORT.md)
- [자산과 라이선스](design/ASSET_LICENSES.md) · [학습 가이드](docs/LEARNING_GUIDE.md)

예상 공개 주소는 `https://munwonwe.github.io/My-Universe-Picture/`입니다. 최초 공개는 콘텐츠와 파일 검토 및 승인 이후 진행합니다.

[Attic AI 설정과 로컬·운영 검증 방법](docs/ATTIC_AI.md)
