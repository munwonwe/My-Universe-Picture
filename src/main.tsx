import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Link, Route, Routes } from "react-router-dom";
import { Frame, PageHeading } from "./components/Frame.tsx";
import { Home } from "./pages/Home.tsx";
import { Owner } from "./pages/Owner.tsx";
import { Board, PostDetail } from "./pages/Board.tsx";
import { Gallery } from "./pages/Gallery.tsx";
import "./styles/site.css";
import "./styles/home.css";
import "./styles/content.css";
import "./styles/static.css";

const Chat = lazy(() => import("./pages/Chat.tsx"));

createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <Routes>
      <Route element={<Frame />}>
        <Route index element={<Home />} />
        <Route
          path="chat"
          element={
            <Suspense
              fallback={<p role="status">Attic AI를 불러오는 중입니다.</p>}
            >
              <Chat />
            </Suspense>
          }
        />
        <Route path="owner" element={<Owner />} />
        <Route path="board" element={<Board />} />
        <Route path="board/:id" element={<PostDetail />} />
        <Route path="board/gallery" element={<Gallery />} />
        <Route path="board/gallery/:id" element={<Gallery />} />
        <Route
          path="*"
          element={
            <>
              <PageHeading label="404" title="페이지를 찾을 수 없습니다" />
              <Link to="/">다락방 홈으로</Link>
            </>
          }
        />
      </Route>
    </Routes>
  </HashRouter>,
);
