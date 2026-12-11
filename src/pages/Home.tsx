import {
  ArrowRight,
  BookOpen,
  CloudRain,
  DoorOpen,
  Ear,
  LampDesk,
  Moon,
  Sparkles,
  UserRound,
  Wallpaper,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { asset, data, dateLabel } from "../content.ts";
import { RainPlayer } from "../components/RainPlayer.tsx";
import { Avatar, PageHeading, type Site } from "../components/Frame.tsx";

const drops = Array.from({ length: 27 }, (_, i) => ({
  left: ((i * 37) % 99) + "%",
  animationDelay: "-" + i * 0.23 + "s",
  animationDuration: 0.75 + (i % 7) * 0.15 + "s",
}));
const clock = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const calendar = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  weekday: "long",
});

export function Home() {
  const { profile, settings, preferences } = useOutletContext<Site>();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  const animate = preferences.motion;
  const hour = Number(clock.format(now).split(":")[0]);
  return (
    <>
      <div className="home-heading">
        <PageHeading
          label="MY UNIVERSE"
          title={settings?.title ?? "비 오는 다락방"}
          description={settings?.description ?? "일상, 취향, 그리고 나의 기록."}
        />
        <div className="clock">
          <Moon size={21} />
          <div>
            <strong>{clock.format(now)}</strong>
            <span>
              {calendar.format(now)} · 서울{" "}
              {hour >= 6 && hour < 18 ? "낮" : "밤"}
            </span>
          </div>
        </div>
      </div>
      <div className="home-grid">
        <section className="panel room" aria-label="다락방 미니룸">
          <div className="room-top">
            <div>
              <DoorOpen size={15} />
              <strong>다락방 미니룸</strong>
            </div>
            <span className="live">
              <i /> RAINY NIGHT
            </span>
          </div>
          <div className="room-scene">
            <img
              className="room-image"
              src={asset("rainy-attic.webp")}
              alt="빗방울이 맺힌 창 너머 도시 야경과, 오래된 컴퓨터와 스탠드가 놓인 다락방"
            />
            {animate && (
              <div className="room-effects" aria-hidden="true">
                {preferences.lights && <span className="lamp-glow" />}
                <span className="city-glimmer" />
                <span className="curtain-shade" />
                <div className="rain">
                  {drops.map((style, i) => (
                    <i
                      className={i % 6 === 0 ? "streak" : undefined}
                      key={i}
                      style={style}
                    />
                  ))}
                </div>
              </div>
            )}
            <Link
              to="/board"
              className="hotspot desk"
              aria-label="책상에서 게시판 열기"
            >
              <LampDesk size={17} />
              <span>기록 읽기</span>
            </Link>
            <Link
              to="/owner"
              className="hotspot photo"
              aria-label="엽서에서 주인장 소개 열기"
            >
              <Wallpaper size={17} />
              <span>주인장</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                const play =
                  document.querySelector<HTMLButtonElement>(
                    "#rain-player .play",
                  );
                play?.focus();
                play?.scrollIntoView({ block: "nearest" });
              }}
              className="hotspot window"
              aria-label="빗소리 플레이어로 이동"
            >
              <Ear size={17} />
              <span>빗소리</span>
            </button>
          </div>
          <div className="room-bottom">
            <span>
              <Sparkles size={13} /> 방 안의 소품을 눌러보세요
            </span>
            <button
              className="motion"
              type="button"
              onClick={() => preferences.patch({ motion: !animate })}
              aria-pressed={animate}
            >
              <CloudRain size={14} /> 효과 {animate ? "켜짐" : "꺼짐"}
            </button>
          </div>
        </section>
        <aside className="home-side">
          <section className="panel owner-card">
            <div className="panel-label">
              <UserRound size={15} />
              <h2>주인장</h2>
            </div>
            <div className="identity">
              <Avatar profile={profile} />
              <div>
                <h3>{profile?.nickname ?? "다락방 주인장"}</h3>
                <p>{profile?.occupation ?? "전자공학 · 하드웨어 개발"}</p>
              </div>
            </div>
            <div className="status">
              <i />
              {profile?.status || "다락방에 오신 걸 환영합니다."}
            </div>
            <Link className="subtle profile-link" to="/owner">
              주인장 소개 <ArrowRight size={15} />
            </Link>
          </section>
          <RainPlayer />
          <section className="panel counters" aria-label="공개 콘텐츠">
            <div>
              <span>공개 기록</span>
              <strong>{data.posts.length}</strong>
            </div>
            <div>
              <span>공개 사진</span>
              <strong>{data.gallery.length}</strong>
            </div>
          </section>
          <details className="panel preferences">
            <summary>다락방 설정</summary>
            <label>
              스킨{" "}
              <select
                value={preferences.skin}
                onChange={(e) => preferences.patch({ skin: e.target.value })}
              >
                {data.themes.map((theme) => (
                  <option key={theme.id} value={theme.id}>
                    {theme.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.lights}
                onChange={(e) =>
                  preferences.patch({ lights: e.target.checked })
                }
              />{" "}
              조명 효과
            </label>
            <button type="button" onClick={preferences.reset}>
              환경설정 초기화
            </button>
          </details>
        </aside>
      </div>
      <section className="panel recent">
        <div className="section-bar">
          <div className="panel-label">
            <BookOpen size={17} />
            <h2>최근 기록</h2>
          </div>
          <Link className="subtle" to="/board">
            전체 보기 <ArrowRight size={15} />
          </Link>
        </div>
        {data.posts.length === 0 && (
          <p className="muted">아직 공개한 기록이 없습니다.</p>
        )}
        {data.posts.slice(0, 3).map((post) => (
          <Link to={"/board/" + post.id} className="recent-row" key={post.id}>
            <span className="chip">{post.category}</span>
            <strong>{post.title}</strong>
            <time dateTime={post.date}>{dateLabel(post.date)}</time>
          </Link>
        ))}
      </section>
      <section className="panel recent">
        <div className="section-bar">
          <div className="panel-label">
            <Wallpaper size={15} />
            <h2>최근 사진</h2>
          </div>
          <Link className="subtle" to="/board/gallery">
            갤러리 <ArrowRight size={15} />
          </Link>
        </div>
        {data.gallery.length === 0 && (
          <p className="muted">아직 공개한 사진이 없습니다.</p>
        )}
        {[...data.gallery]
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 2)
          .map((photo) => (
            <Link
              className="recent-row"
              key={photo.id}
              to={"/board/gallery/" + photo.id}
            >
              <span className="chip">삽화</span>
              <strong>{photo.title}</strong>
              <time dateTime={photo.date}>{dateLabel(photo.date)}</time>
            </Link>
          ))}
        <p className="muted">콘텐츠 업데이트 · {dateLabel(settings.updated)}</p>
      </section>
    </>
  );
}
