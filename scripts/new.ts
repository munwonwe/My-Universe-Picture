import { writeFileSync } from "node:fs";
const id = process.argv[2];
if (!id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))
  throw new Error("사용법: npm run content:new -- my-post");
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(
  new Date(),
);
writeFileSync(
  `content/posts/${id}.md`,
  `---\nid: ${id}\ntitle: 새 기록\ncategory: 자유기록\ndate: ${day}\ntags: []\n---\n\n본문을 작성하세요.\n`,
  { flag: "wx" },
);
