# Attic AI v1.0

GitHub Pages의 `#/chat`에서 Cloudflare Worker v0.2.0에 현재 질문만 보냅니다. 서버의 모델은 사용자가 제공한 운영 계약상 Google Gemma 4 26B입니다. 브라우저에서 선택한 대화에는 이전 질문과 답변을 표시하지만, 모델에 이전 기록을 보내지는 않습니다.

## 공개 설정

`src/features/chat/api.ts`의 기본값은 프로젝트에 발급된 **공개 Turnstile Site Key**입니다. 키를 바꿀 때는 `VITE_ATTIC_TURNSTILE_SITE_KEY`를 빌드 환경에서 지정할 수 있습니다. `VITE_` 값은 브라우저에 공개되므로 Cloudflare의 서버 비밀키와 백엔드 시험용 토큰을 소스·환경변수·빌드에 넣지 않습니다. Turnstile의 운영 호스트는 `munwonwe.github.io`, action은 `attic_chat`입니다.

운영 출처에서만 위젯을 로드하고 현재 질문과 새 토큰을 HTTPS POST로 보냅니다. 사용한 토큰을 다시 사용하지 않으며 응답 성공·실패 후 위젯을 초기화합니다. Worker의 CORS, 토큰 검증, 요청 제한은 기존 설정을 사용합니다. 요청은 45초가 지나면 브라우저에서 중단합니다. 질문 제한은 입력창에서 1,000자로 적용합니다.

`npm run dev`와 `npm run preview`에서는 로컬 UI를 볼 수 있으나 운영 Worker 전송은 비활성화됩니다. Playwright의 챗봇 테스트는 정적 빌드를 로컬에서 제공하고 Turnstile 및 Worker의 응답을 테스트 브라우저에서만 모의 처리합니다. 운영 CORS 허용 목록과 인증을 변경하지 않습니다.

## 대화 기록

저장이 허용된 브라우저는 최근 대화 최대 10개를 보관하며 대화당 최근 질문·답변 30쌍을 저장합니다. 새 대화에서 이전 대화를 다시 열 수 있고, 기록 삭제는 이 브라우저의 챗봇 기록만 지웁니다. 토큰과 실패한 요청은 저장하지 않습니다. 저장소가 차단되면 현재 화면에만 대화가 남습니다. 답변은 원본 HTML과 외부 이미지를 표시하지 않는 Markdown으로 렌더링합니다.

## 공개 승인 후 확인

운영 사이트에서 실제 Turnstile 인증을 완료하고 일반 질문을 한 건 전송해 신규 토큰 발급, CORS 응답과 답변 표시를 확인합니다. 성공 후 다음 질문에서 새 인증이 완료되어야 전송할 수 있는지도 확인합니다.

## v1.0.1 초기화

비동기 Turnstile 스크립트는 [Cloudflare Explicit Rendering](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/)의 `render=explicit`과 전역 `onload` 콜백으로 초기화합니다. 콜백이 오기 전에는 위젯을 생성하지 않으며, 페이지를 이동해도 로드 중이거나 이미 로드된 동일 스크립트를 공유합니다. 위젯이 반환한 오류 코드는 화면과 브라우저 콘솔에 표시합니다. 토큰 만료와 인증 시간 초과는 구분해 안내합니다.

이전 Playwright 스텁은 `ready()` 콜백을 즉시 호출해 비동기 스크립트에서 Cloudflare가 해당 호출을 거부하는 조건을 재현하지 못했습니다. 회귀 테스트는 이 호출을 거부하고 공식 onload 신호를 지연해서, 신호 전에는 렌더링하지 않고 신호 후에는 한 번만 렌더링하는지 확인합니다.
