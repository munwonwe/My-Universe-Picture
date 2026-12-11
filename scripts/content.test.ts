import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readContent } from "./content.ts";

function fixture(run: (root: string) => void) {
  const root = mkdtempSync(join(tmpdir(), "attic-content-"));
  try {
    cpSync("content", join(root, "content"), { recursive: true });
    cpSync("public", join(root, "public"), { recursive: true });
    run(root);
  } finally {
    rmSync(root, { force: true, recursive: true });
  }
}
describe("public content", () => {
  it("indexes dated posts and local gallery assets", () => {
    const data = readContent();
    expect(data.posts[0].id).toBe("welcome");
    expect(data.gallery).toHaveLength(2);
  });
  it("rejects a draft flag", () => {
    fixture((root) => {
      writeFileSync(
        join(root, "content/posts/oops.md"),
        "---\nid: oops\ntitle: draft\ncategory: 일상\ndate: 2026-12-11\ntags: []\nvisibility: draft\n---\n본문",
      );
      expect(() => readContent(root)).toThrow();
    });
  });
  it("rejects missing referenced images and mismatched slugs", () => {
    fixture((root) => {
      const rootPost = join(root, "content/posts/oops.md");
      const metadata =
        "---\nid: oops\ntitle: 사진\ncategory: 사진\ndate: 2026-12-11\ntags: []\n---\n";
      writeFileSync(
        rootPost,
        metadata + "![이미지][missing]\n\n[missing]: gallery/missing.webp",
      );
      expect(() => readContent(root)).toThrow("이미지 파일 누락");
      writeFileSync(
        rootPost,
        metadata.replace("id: oops", "id: welcome") + "다른 글",
      );
      expect(() => readContent(root)).toThrow("게시글 이름");
    });
  });
});
