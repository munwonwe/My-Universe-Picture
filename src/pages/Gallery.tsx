import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { PageHeading } from "../components/Frame.tsx";
import { asset, data, dateLabel } from "../content.ts";

function Picture({
  path,
  title,
  lazy = false,
}: {
  path: string;
  title: string;
  lazy?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <p className="notice">이미지를 불러올 수 없습니다.</p>;
  return (
    <img
      src={asset(path)}
      alt={title}
      onError={() => setFailed(true)}
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
    />
  );
}
export function Gallery() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef(0);
  const category = params.get("category") ?? "";
  const date = params.get("date") ?? "";
  const photos = data.gallery.filter(
    (photo) =>
      (!category || photo.category === category) &&
      (!date || photo.date === date),
  );
  const photo = id ? data.gallery.find((item) => item.id === id) : undefined;
  const index = photos.findIndex((item) => item.id === photo?.id);
  const suffix = params.size ? "?" + params.toString() : "";
  const path = (id?: string) =>
    "/board/gallery" + (id ? "/" + id : "") + suffix;
  function go(delta: number) {
    const next = photos[index + delta];
    if (index >= 0 && next) void navigate(path(next.id));
  }
  useEffect(() => {
    const element = dialog.current;
    if (photo && element && !element.open) element.showModal();
    return () => {
      if (element?.open) element.close();
    };
  }, [photo]);
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }
  return (
    <>
      <Link className="subtle back" to="/board">
        ← 게시판
      </Link>
      <PageHeading label="GALLERY" title="사진 갤러리" />
      <section className="panel content-panel">
        <div className="filters">
          <select
            aria-label="사진 카테고리"
            value={category}
            onChange={(event) => filter("category", event.target.value)}
          >
            <option value="">모든 카테고리</option>
            {[...new Set(data.gallery.map((item) => item.category))].map(
              (value) => (
                <option key={value}>{value}</option>
              ),
            )}
          </select>
          <select
            aria-label="사진 날짜"
            value={date}
            onChange={(event) => filter("date", event.target.value)}
          >
            <option value="">모든 날짜</option>
            {[...new Set(data.gallery.map((item) => item.date))]
              .sort()
              .reverse()
              .map((value) => (
                <option key={value} value={value}>
                  {dateLabel(value)}
                </option>
              ))}
          </select>
        </div>
        {id && !photo && <p role="alert">사진을 찾을 수 없습니다.</p>}
        {!photos.length && (
          <p className="muted">조건에 맞는 사진이 없습니다.</p>
        )}
        <div className="gallery-grid">
          {photos.map((item) => (
            <Link key={item.id} to={path(item.id)}>
              <Picture path={item.thumbnail} title={item.title} lazy />
              <strong>{item.title}</strong>
              <time dateTime={item.date}>{dateLabel(item.date)}</time>
            </Link>
          ))}
        </div>
      </section>
      {photo && (
        <dialog
          ref={dialog}
          className="panel lightbox"
          aria-labelledby="photo-title"
          onCancel={(event) => {
            event.preventDefault();
            void navigate(path());
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") go(-1);
            if (event.key === "ArrowRight") go(1);
          }}
        >
          <div className="section-bar">
            <h2 id="photo-title">{photo.title}</h2>
            <button autoFocus onClick={() => void navigate(path())}>
              닫기
            </button>
          </div>
          <div
            onTouchStart={(event) => {
              touch.current = event.touches[0].clientX;
            }}
            onTouchEnd={(event) => {
              const delta = event.changedTouches[0].clientX - touch.current;
              if (Math.abs(delta) > 65) go(delta < 0 ? 1 : -1);
            }}
          >
            <Picture key={photo.id} path={photo.image} title={photo.title} />
          </div>
          <p>
            {photo.description} · {dateLabel(photo.date)}
          </p>
          <div className="actions">
            <button disabled={index <= 0} onClick={() => go(-1)}>
              이전 사진
            </button>
            <button
              disabled={index < 0 || index >= photos.length - 1}
              onClick={() => go(1)}
            >
              다음 사진
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
