# 구조

```mermaid
flowchart LR
    Files["공개 Markdown·JSON"] --> Validate["content:validate"]
    Validate --> Index["생성 JSON 인덱스"]
    Index --> UI["React 및 HashRouter"]
    Artwork["public: 미니룸·사진"] --> UI
    UI <--> Storage["브라우저 설정·즐겨찾기"]
    UI --> Static["Vite dist → Pages"]
```

제품 런타임은 React, React Router, react-markdown과 Web Audio를 사용한다. Node.js는 콘텐츠 검증·빌드·테스트 단계에만 쓰인다. src/pages는 화면, src/components는 공용 UI, src/features는 브라우저 상태와 음원, src/styles는 원본 스타일과 추가 화면 스타일이다. Vite가 생성한 파일만 Pages가 제공한다.
