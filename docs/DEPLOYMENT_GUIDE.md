# GitHub Pages

최초 배포 전 공개할 파일·이력을 리뷰한다. 승인 이후 신규 원격에만 브랜치를 푸시한다. Settings → Pages → Build and deployment → Source를 **GitHub Actions**로 설정한다. Settings → Secrets and variables → Actions → Variables에서 저장소 변수 `PAGES_DEPLOY_ENABLED`를 `true`로 만든 뒤 Actions의 GitHub Pages 워크플로를 main에서 실행한다. 적용 이후 main 푸시에서 자동 배포된다. 재중지하려면 이 변수를 지우거나 false로 바꾼다. 이미 게시된 사이트를 내리는 작업은 Pages 설정에서 따로 수행한다.

워크플로는 dist만 업로드하고 배포 단계에만 Pages와 OIDC 권한을 부여한다. 예상 링크는 `https://munwonwe.github.io/My-Universe-Picture/`다. 최초 실제 배포 후 홈과 `#/board/welcome`, `#/board/gallery/night-window`를 직접 열고 새로고침한다. 원본 전체 프로젝트를 배포 대상에 넣지 않는다.
