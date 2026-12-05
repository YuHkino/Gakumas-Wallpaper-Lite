import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { getCoverUrl, songs } from "../catalog";

test("Pages exposes covers, lyrics and playlist navigation without loading song audio", () => {
  const previousPreview = process.env.REACT_APP_PAGES_PREVIEW;
  process.env.REACT_APP_PAGES_PREVIEW = "true";
  const Main = require("../Main").default;
  if (previousPreview === undefined) {
    delete process.env.REACT_APP_PAGES_PREVIEW;
  } else {
    process.env.REACT_APP_PAGES_PREVIEW = previousPreview;
  }

  localStorage.clear();
  let randomValue = 0;
  jest.spyOn(Math, "random").mockImplementation(() => {
    randomValue += 0.000001;
    return randomValue;
  });
  const play = jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const source = jest.spyOn(HTMLMediaElement.prototype, "src", "set");
  try {
    const { container } = render(<Main />);
    const cover = container.querySelector(".mainImage");
    const firstCover = cover.getAttribute("src");
    expect(firstCover).toMatch(/\.webp$/);
    const preloaded = [];
    jest.spyOn(window, "Image").mockImplementation(function () {
      preloaded.push(this);
    });
    fireEvent.load(cover);
    expect(preloaded.map((image) => image.src)).toEqual([
      getCoverUrl(songs[songs.length - 1].coverPath, true),
      getCoverUrl(songs[1].coverPath, true),
    ]);
    expect(screen.getByText("网页预览 · 歌曲播放关闭")).toBeTruthy();
    const firstLyric = screen.getByText("モノクロな ホログラム");
    fireEvent.click(firstLyric);
    expect(play).not.toHaveBeenCalled();
    expect(screen.queryByRole("slider", { name: "播放进度" })).toBeNull();
    expect(screen.queryByRole("slider", { name: "音量" })).toBeNull();

    const settings = screen.getByRole("button", { name: "设置", exact: true });
    fireEvent.click(settings);
    expect(screen.getByRole("group", { name: "显示选项" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "频谱" })).toBeNull();

    const about = screen.getByRole("button", { name: "关于此壁纸" });
    expect(screen.getByRole("group", { name: "显示选项" }).lastElementChild).toBe(about);
    expect(screen.queryByRole("button", { name: "版权与鸣谢" })).toBeNull();
    fireEvent.click(about);
    const credits = screen.getByRole("dialog", { name: "版权与鸣谢" });
    expect(screen.getByRole("link", { name: "轻量版仓库" }).getAttribute("href")).toBe(
      "https://github.com/YuHkino/Gakumas-Wallpaper-Lite",
    );
    expect(screen.getByRole("button", { name: "关闭" })).toBe(document.activeElement);
    fireEvent.click(screen.getByRole("button", { name: "日本語" }));
    expect(screen.getByRole("dialog", { name: "著作権・クレジット" }).getAttribute("lang")).toBe("ja");
    expect(screen.getByRole("link", { name: "著作権・免責事項の全文" }).getAttribute("href")).toBe("./DISCLAIMER.md");
    fireEvent.click(screen.getByRole("button", { name: "한국어" }));
    expect(screen.getByRole("dialog", { name: "저작권 및 제작진" }).getAttribute("lang")).toBe("ko");
    expect(screen.getByRole("button", { name: "한국어" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("dialog", { name: "Copyright & Credits" })).toBe(credits);
    fireEvent.click(screen.getByRole("button", { name: "简体中文" }));
    fireEvent.keyDown(credits, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(about).toBe(document.activeElement);

    fireEvent.click(about);
    fireEvent.click(screen.getByRole("dialog", { name: "版权与鸣谢" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    const lyricsMenuButton = screen.getByRole("button", { name: "歌词", exact: true });
    fireEvent.click(lyricsMenuButton);
    expect(container.querySelector(".lrc-container")).toBeNull();
    fireEvent.click(lyricsMenuButton);
    expect(container.querySelector(".lrc-container")).toBeTruthy();
    fireEvent.click(settings);
    expect(screen.queryByRole("group", { name: "显示选项" })).toBeNull();
    const filter = screen.getByRole("button", { name: "全部偶像", exact: true });
    fireEvent.click(filter);
    const optionsList = screen.getByRole("listbox", { name: "全部偶像" });
    Object.defineProperties(optionsList, {
      clientHeight: { value: 200 },
      scrollHeight: { value: 500 },
    });
    expect(screen.queryByRole("scrollbar")).toBeNull();
    const down = screen.getByRole("button", { name: "向下滚动偶像列表" });
    fireEvent.click(down);
    expect(optionsList.scrollTop).toBe(130);
    fireEvent.click(down);
    fireEvent.click(down);
    expect(optionsList.scrollTop).toBe(300);
    expect(down.getAttribute("aria-disabled")).toBe("true");
    const up = screen.getByRole("button", { name: "向上滚动偶像列表" });
    fireEvent.click(up);
    expect(optionsList.scrollTop).toBe(170);
    expect(filter.getAttribute("aria-expanded")).toBe("true");
    const saki = screen.getByRole("option", { name: "花海 咲季" });
    fireEvent.click(saki);
    expect(filter.textContent).toContain("花海 咲季");
    expect(screen.queryByRole("button", { name: "1. コントラスト" })).toBeNull();
    fireEvent.keyDown(filter, { key: "ArrowDown" });
    expect(document.activeElement.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(document.activeElement, { key: "Home" });
    expect(document.activeElement.textContent).toContain("全部偶像");
    fireEvent.click(document.activeElement);
    expect(screen.queryByRole("listbox")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "上一页" }));
    expect(screen.getByRole("button", { name: `${songs.length}. ${songs[songs.length - 1].name}` })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "下一页" }));
    expect(screen.getByRole("button", { name: "1. コントラスト" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "随机切换" }));
    fireEvent.click(screen.getByRole("button", { name: "下一首" }));
    expect(cover.getAttribute("src")).not.toBe(firstCover);
    expect(container.querySelector(".lrc-container")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "+ 歌单 1" }));
    fireEvent.click(screen.getByRole("button", { name: "歌单 1" }));
    expect(screen.getByRole("button", { name: /サンフェーデッド/ })).toBeTruthy();
    expect(source).toHaveBeenCalled();
    expect(source.mock.calls.every(([url]) => url.startsWith("./assets/audios/"))).toBe(true);
  } finally {
    jest.restoreAllMocks();
    localStorage.clear();
  }
});
