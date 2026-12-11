# 콘텐츠

`npm run content:new -- my-post`는 공개 Markdown 골격을 생성한다. ID는 소문자 영문·숫자·하이픈으로 구성하며 파일명과 같아야 한다. 제목, 등록된 카테고리, 날짜(YYYY-MM-DD), 태그 배열과 본문이 필요하다. 수정 날짜는 작성일 이후로 둔다. 원본 HTML은 렌더링하지 않으며 이미지는 `![설명](gallery/my-image.webp)`처럼 public 아래 허용된 로컬 래스터 이미지를 가리킨다.

프로필과 사이트 소개는 각 JSON을 편집한다. 사진은 EXIF가 제거된 공개 승인 이미지와 썸네일을 public/gallery에 넣고 content/gallery/gallery.json에 등록한다. 빌드 전에 `npm run content:validate`를 실행한다. 생성 인덱스는 Git에서 제외한다. 공개 저장소의 파일과 이력은 열람할 수 있으므로 초안과 개인 자료는 저장소 밖에 둔다.
