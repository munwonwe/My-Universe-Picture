import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";
import { z } from "zod";
import { unified } from "unified";
import remarkParse from "remark-parse";
import { visit } from "unist-util-visit";

const label = z.string().trim().min(1).max(160);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const day = z.iso.date();
const media = z
  .string()
  .regex(/^(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif)$/i);
const post = z
  .object({
    id,
    title: label,
    category: label,
    date: day,
    updated: day.optional(),
    tags: z.array(label).max(12),
    visibility: z.literal("public").optional(),
  })
  .strict();
const profileSchema = z
  .object({
    nickname: label,
    status: z.string(),
    intro: z.string(),
    occupation: z.string(),
    interests: z.string(),
    hobbies: z.string().default(""),
    favorites: z.string(),
    values: z.string(),
    goals: z.string(),
    about: z.string(),
    avatar: media,
  })
  .strict();
const settingsSchema = z
  .object({
    title: label,
    description: z.string(),
    updated: day,
    theme: z.enum(["midnight", "amber"]),
    audio: z.literal("rain"),
  })
  .strict();
const gallerySchema = z
  .object({
    id,
    title: label,
    description: z.string(),
    date: day,
    category: label,
    image: media,
    thumbnail: media,
  })
  .strict();
function unique(items: string[], kind: string) {
  if (new Set(items).size !== items.length) throw new Error(kind + " 중복");
}
export function readContent(root = process.cwd()) {
  const json = (name: string) =>
    JSON.parse(readFileSync(resolve(root, "content", name), "utf8")) as unknown;
  function asset(path: string) {
    media.parse(path);
    if (!existsSync(resolve(root, "public", path)))
      throw new Error("이미지 파일 누락: " + path);
  }
  const profile = profileSchema.parse(json("profile.json"));
  const settings = settingsSchema.parse(json("site-settings.json"));
  const categories = z.array(label).nonempty().parse(json("categories.json"));
  const themes = z
    .array(
      z.object({ id: z.enum(["midnight", "amber"]), name: label }).strict(),
    )
    .nonempty()
    .parse(json("themes.json"));
  const audio = z
    .array(
      z.object({ id: z.literal("rain"), name: label, caption: label }).strict(),
    )
    .nonempty()
    .parse(json("audio.json"));
  const gallery = z.array(gallerySchema).parse(json("gallery/gallery.json"));
  unique(categories, "카테고리");
  unique(
    themes.map((x) => x.id),
    "스킨",
  );
  unique(
    audio.map((x) => x.id),
    "환경음",
  );
  if (!themes.some((x) => x.id === settings.theme))
    throw new Error("기본 스킨을 찾을 수 없습니다.");
  unique(
    gallery.map((x) => x.id),
    "사진 ID",
  );
  asset(profile.avatar);
  gallery.forEach(({ image, thumbnail }) => {
    asset(image);
    asset(thumbnail);
  });
  const posts = readdirSync(resolve(root, "content/posts"))
    .filter((name) => name.endsWith(".md") && name !== "README.md")
    .map((name) => {
      const file = readFileSync(resolve(root, "content/posts", name), "utf8");
      const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(file);
      if (!header) throw new Error("YAML 메타데이터가 필요합니다: " + name);
      const metadata = post.parse(parse(header[1], { maxAliasCount: 0 }));
      const content = file.slice(header[0].length);
      if (
        name !== metadata.id + ".md" ||
        !categories.includes(metadata.category) ||
        !content.trim() ||
        (metadata.updated && metadata.updated < metadata.date)
      )
        throw new Error(
          "게시글 이름·카테고리·본문·수정일을 확인하세요: " + name,
        );
      const tree = unified().use(remarkParse).parse(content);
      const definitions = new Map<string, string>();
      visit(tree, "definition", (node) => {
        definitions.set(node.identifier, node.url);
      });
      visit(tree, "image", (node) => asset(node.url));
      visit(tree, "imageReference", (node) =>
        asset(definitions.get(node.identifier) ?? ""),
      );
      return { ...metadata, body: content.trim() };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  unique(
    posts.map((x) => x.id),
    "게시글 ID",
  );
  return { profile, settings, categories, themes, audio, gallery, posts };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const data = readContent();
  writeFileSync("src/generated-content.json", JSON.stringify(data));
  console.log(
    `콘텐츠 검증: 글 ${data.posts.length}건, 사진 ${data.gallery.length}건`,
  );
}
