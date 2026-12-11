import { expect, test } from "@playwright/test";
const base = "/My-Universe-Picture/";
test("miniroom, audio, stored skin and responsive layout under Pages base", async ({
  page,
}, info) => {
  const errors: string[] = [];
  const apiRequests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.includes("/api/"))
      apiRequests.push(request.url());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base);
  await expect(
    page.getByRole("heading", { name: "비 오는 다락방" }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".room-image")
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBe(1536);
  await page.screenshot({
    path: info.outputPath("home-desktop.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "빗소리 플레이어로 이동" }).click();
  await expect(page.getByRole("button", { name: "빗소리 재생" })).toBeFocused();
  await page.getByRole("button", { name: "빗소리 재생" }).click();
  await expect(
    page.getByRole("button", { name: "빗소리 일시정지" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "엽서에서 주인장 소개 열기" }).click();
  await expect(
    page.getByRole("heading", { name: "주인장", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "빗소리 일시정지" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "빗소리 일시정지" }).click();
  await page.goto(base);
  await page.getByText("다락방 설정", { exact: true }).click();
  await page.getByLabel("스킨").selectOption("amber");
  await page.getByRole("button", { name: "효과 켜짐" }).click();
  await page.reload();
  await expect(page.locator(".site")).toHaveAttribute("data-skin", "amber");
  await expect(page.locator(".rain")).toHaveCount(0);
  await page.getByText("다락방 설정", { exact: true }).click();
  await page.getByRole("button", { name: "환경설정 초기화" }).click();
  await expect(page.locator(".site")).toHaveAttribute("data-skin", "midnight");
  await page.getByText("다락방 설정", { exact: true }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".rain i").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  for (const width of [1920, 1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBe(width);
    if (width === 390)
      await page.screenshot({
        path: info.outputPath("home-mobile.png"),
        fullPage: true,
        animations: "disabled",
      });
  }
  expect(errors).toEqual([]);
  expect(apiRequests).toEqual([]);
});

test("markdown, search, bookmark, direct link and image lightbox", async ({
  page,
}, info) => {
  await page.goto(base + "#/board/room");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "취향을 모으는 작은 공간" }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .getByRole("img", { name: "미니룸 삽화의 창가 풍경" })
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "즐겨찾기" }).click();
  await page.goto(base + "#/board");
  await page.getByRole("button", { name: "즐겨찾기" }).click();
  await expect(page.locator(".board-row")).toHaveCount(1);
  await page.getByRole("button", { name: "즐겨찾기" }).click();
  await page.getByRole("textbox", { name: "게시글 검색" }).fill("Markdown");
  await page.getByRole("button", { name: "검색" }).click();
  await expect(page.locator(".board-row")).toHaveCount(1);
  await page.locator(".board-row").click();
  await expect(page.locator("pre code")).toContainText("my-post.md");
  await page.goto(base + "#/board/missing");
  await expect(page.getByRole("alert")).toContainText(
    "게시글을 찾을 수 없습니다.",
  );
  await page.goto(base + "#/board/gallery/night-window");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("오래된 작업대");
  await page.screenshot({
    path: info.outputPath("gallery.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".gallery-grid a")).toHaveCount(2);
});

test("restricted browser storage falls back to defaults", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Unavailable");
      },
    }),
  );
  await page.goto(base);
  await expect(
    page.getByRole("heading", { name: "비 오는 다락방" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "효과 켜짐" }).click();
  await expect(page.locator(".rain")).toHaveCount(0);
});
