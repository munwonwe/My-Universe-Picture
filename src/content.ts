import data from "./generated-content.json";
export { data };
export type Post = (typeof data.posts)[number];
export const asset = (path: string) => import.meta.env.BASE_URL + path;
export function dateLabel(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeZone: "Asia/Seoul",
  }).format(new Date(value));
}
export function searchPosts(
  q: string,
  category: string,
  tag: string,
  oldest: boolean,
) {
  const query = q.trim().toLowerCase();
  const results = data.posts.filter(
    (post) =>
      (!category || post.category === category) &&
      (!tag || post.tags.includes(tag)) &&
      [post.title, post.body, post.category, ...post.tags].some((value) =>
        value.toLowerCase().includes(query),
      ),
  );
  return oldest ? results.reverse() : results;
}
