import { ArrowLeft, ArrowRight, BookOpen, Search } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  Link,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { PageHeading, type Site } from "../components/Frame.tsx";
import { data, dateLabel, searchPosts } from "../content.ts";

const pageSize = 6;
const PostMarkdown = lazy(() => import("../components/PostMarkdown.tsx"));
export function Board() {
  const [params, setParams] = useSearchParams();
  const { preferences } = useOutletContext<Site>();
  const category = params.get("category") ?? "";
  const tag = params.get("tag") ?? "";
  const oldest = params.get("sort") === "oldest";
  const view = params.get("view") ?? "";
  const query = params.get("q") ?? "";
  const tags = [...new Set(data.posts.flatMap((post) => post.tags))];
  const results = searchPosts(query, category, tag, oldest).filter((post) =>
    view === "saved"
      ? preferences.saved.includes(post.id)
      : view === "recent"
        ? preferences.recent.includes(post.id)
        : true,
  );
  if (view === "recent")
    results.sort(
      (a, b) =>
        preferences.recent.indexOf(a.id) - preferences.recent.indexOf(b.id),
    );
  const last = Math.max(1, Math.ceil(results.length / pageSize));
  const requested = Number(params.get("page"));
  const page = Number.isSafeInteger(requested)
    ? Math.min(last, Math.max(1, requested))
    : 1;
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  }
  return (
    <>
      <PageHeading
        label="NOTEBOOK"
        title="게시판"
        description="일상과 생각을 남겨두는 기록장."
      />
      <section className="panel content-panel">
        <div className="board-tools">
          <form
            className="search"
            key={query}
            onSubmit={(event) => {
              event.preventDefault();
              filter(
                "q",
                String(new FormData(event.currentTarget).get("q")).trim(),
              );
            }}
          >
            <input
              name="q"
              defaultValue={query}
              aria-label="게시글 검색"
              placeholder="제목이나 내용으로 검색"
              maxLength={100}
            />
            <button aria-label="검색">
              <Search size={17} />
            </button>
          </form>
          <select
            aria-label="정렬"
            value={oldest ? "oldest" : "latest"}
            disabled={view === "recent"}
            onChange={(event) => filter("sort", event.target.value)}
          >
            <option value="latest">최신순</option>
            <option value="oldest">오래된순</option>
          </select>
        </div>
        <div className="filters" aria-label="카테고리">
          {["", ...data.categories].map((item) => (
            <button
              key={item}
              aria-pressed={category === item}
              onClick={() => filter("category", item)}
            >
              {item || "전체"}
            </button>
          ))}
        </div>
        <div className="board-tools">
          <select
            aria-label="태그"
            value={tag}
            onChange={(event) => filter("tag", event.target.value)}
          >
            <option value="">모든 태그</option>
            {tags.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <div className="actions">
            <button
              aria-pressed={view === "saved"}
              onClick={() => filter("view", view === "saved" ? "" : "saved")}
            >
              즐겨찾기
            </button>
            <button
              aria-pressed={view === "recent"}
              onClick={() => filter("view", view === "recent" ? "" : "recent")}
            >
              최근 읽은 글
            </button>
            <Link className="subtle" to="/board/gallery">
              사진 갤러리 <ArrowRight size={15} />
            </Link>
          </div>
        </div>
        {(view === "saved" || view === "recent") && (
          <p className="muted">이 브라우저에 저장된 기록입니다.</p>
        )}
        {results.length === 0 && (
          <div className="empty">
            <BookOpen size={26} />
            <p>조건에 맞는 기록이 없습니다.</p>
            <button onClick={() => setParams({})}>전체 기록 보기</button>
          </div>
        )}
        {results.slice((page - 1) * pageSize, page * pageSize).map((post) => (
          <Link className="board-row" to={"/board/" + post.id} key={post.id}>
            <span className="chip">{post.category}</span>
            <div>
              <h2>{post.title}</h2>
              <p>{post.body.split("\n")[0]}</p>
            </div>
            <time dateTime={post.date}>{dateLabel(post.date)}</time>
            <ArrowRight size={17} />
          </Link>
        ))}
        {last > 1 && (
          <div className="pagination">
            <button
              disabled={page <= 1}
              onClick={() => filter("page", String(page - 1))}
            >
              이전
            </button>
            <span>
              {page} / {last}
            </span>
            <button
              disabled={page >= last}
              onClick={() => filter("page", String(page + 1))}
            >
              다음
            </button>
          </div>
        )}
      </section>
    </>
  );
}

export function PostDetail() {
  const { id } = useParams();
  const { preferences } = useOutletContext<Site>();
  const { remember } = preferences;
  const [feedback, setFeedback] = useState("");
  const index = data.posts.findIndex((item) => item.id === id);
  const post = data.posts[index];
  useEffect(() => {
    if (post) remember(post.id);
  }, [post, remember]);
  const related = post
    ? data.posts
        .filter(
          (item) =>
            item.id !== post.id &&
            (item.category === post.category ||
              item.tags.some((tag) => post.tags.includes(tag))),
        )
        .slice(0, 3)
    : [];
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setFeedback("글 주소를 복사했습니다.");
    } catch {
      setFeedback("복사 권한이 없습니다. 주소창에서 주소를 복사하세요.");
    }
  }
  return (
    <>
      <Link className="subtle back" to="/board">
        <ArrowLeft size={16} /> 게시판
      </Link>
      {!post ? (
        <p className="notice" role="alert">
          게시글을 찾을 수 없습니다.
        </p>
      ) : (
        <article className="panel content-panel detail">
          <span className="chip">{post.category}</span>
          <h1>{post.title}</h1>
          <div className="muted">
            <time dateTime={post.date}>{dateLabel(post.date)}</time>
            {post.updated && (
              <>
                {" "}
                · 수정{" "}
                <time dateTime={post.updated}>{dateLabel(post.updated)}</time>
              </>
            )}
          </div>
          <div className="actions post-actions">
            {post.tags.map((tag) => (
              <Link
                className="chip"
                key={tag}
                to={"/board?tag=" + encodeURIComponent(tag)}
              >
                #{tag}
              </Link>
            ))}
            <button
              aria-pressed={preferences.saved.includes(post.id)}
              onClick={() => preferences.bookmark(post.id)}
            >
              즐겨찾기
            </button>
            <button onClick={() => void copy()}>글 주소 복사</button>
          </div>
          {feedback && <p role="status">{feedback}</p>}
          <Suspense fallback={<p className="muted">본문을 불러오는 중…</p>}>
            <PostMarkdown body={post.body} />
          </Suspense>
          <nav className="post-neighbors" aria-label="인접 게시글">
            {data.posts[index + 1] && (
              <Link
                className="subtle"
                to={"/board/" + data.posts[index + 1].id}
              >
                이전 글 · {data.posts[index + 1].title}
              </Link>
            )}
            {data.posts[index - 1] && (
              <Link
                className="subtle"
                to={"/board/" + data.posts[index - 1].id}
              >
                다음 글 · {data.posts[index - 1].title}
              </Link>
            )}
          </nav>
          {related.length > 0 && (
            <div className="related">
              <h2>관련 기록</h2>
              {related.map((item) => (
                <Link className="subtle" to={"/board/" + item.id} key={item.id}>
                  {item.title}
                </Link>
              ))}
            </div>
          )}
        </article>
      )}
    </>
  );
}
