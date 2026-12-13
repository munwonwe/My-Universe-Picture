import {
  BookOpen,
  CloudRain,
  DoorOpen,
  House,
  Pause,
  MoonStar,
  Sparkles,
  UserRound,
} from "lucide-react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { asset, data } from "../content.ts";
import { usePreferences } from "../features/preferences.ts";
import { useRainPlayer } from "../features/player.ts";

type Profile = typeof data.profile;
export type Site = {
  profile: Profile;
  settings: typeof data.settings;
  preferences: ReturnType<typeof usePreferences>;
  audio: ReturnType<typeof useRainPlayer>;
};
export function Frame() {
  const { pathname } = useLocation();
  const preferences = usePreferences();
  const audio = useRainPlayer(preferences.muted ? 0 : preferences.volume / 100);
  const site: Site = {
    profile: data.profile,
    settings: data.settings,
    preferences,
    audio,
  };
  const title = site.settings.title;
  useEffect(() => {
    document.title = title + " · My-Universe-Picture";
  }, [title]);
  return (
    <div
      className="site"
      data-skin={preferences.skin}
      data-motion={preferences.motion ? "on" : "off"}
    >
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        본문으로 건너뛰기
      </a>
      <header className="header">
        <div className="wrap header-inner">
          <Link to="/" className="brand">
            <span className="brand-icon">
              <MoonStar size={21} />
            </span>
            <span className="brand-name">
              <span className="brand-title">{title}</span>
              <small>RAINY ATTIC</small>
            </span>
          </Link>
          <nav aria-label="주 메뉴">
            <NavLink to="/" end>
              <House size={15} />홈
            </NavLink>
            <NavLink to="/owner">
              <UserRound size={15} />
              주인장
            </NavLink>
            <NavLink to="/board">
              <BookOpen size={15} />
              게시판
            </NavLink>
            <NavLink to="/chat">
              <Sparkles size={15} />
              Attic AI
            </NavLink>
          </nav>
          <div className="header-weather">
            <CloudRain size={16} /> 비 오는 밤
          </div>
        </div>
      </header>
      <main className="wrap main" id="main" tabIndex={-1}>
        <div className="page-transition" key={pathname}>
          <Outlet context={site} />
        </div>
      </main>
      <footer className="wrap footer">
        <span>
          <MoonStar size={15} /> My-Universe <span className="footer-dot" />{" "}
          Rainy Attic
        </span>
        {pathname !== "/" && audio.playing && (
          <button
            className="motion"
            onClick={() => void audio.toggle()}
            disabled={audio.pending}
          >
            <Pause size={14} /> 빗소리 일시정지
          </button>
        )}
      </footer>
    </div>
  );
}

export function Avatar({ profile }: { profile?: Profile }) {
  const [failed, setFailed] = useState("");
  const source = profile?.avatar;
  return (
    <img
      className="avatar"
      src={asset(source && source !== failed ? source : "avatar.webp")}
      alt=""
      onError={() => {
        if (source) setFailed(source);
      }}
    />
  );
}

export function PageHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="page-heading">
      <span className="eyebrow">
        <DoorOpen size={14} />
        {label}
      </span>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}
