import type { Page } from "@playwright/test";

declare global {
  interface Window {
    menuTracks: Set<HTMLAudioElement>;
  }
}

export function watchMenuMusic(blockAutoplay = false) {
  const play = HTMLMediaElement.prototype.play;
  window.menuTracks = new Set();
  if (blockAutoplay) {
    // Browser automation can set userActivation before the player interacts.
    const allowPlayback = (event: Event) => {
      if (event.isTrusted) blockAutoplay = false;
    };
    window.addEventListener("click", allowPlayback, true);
    window.addEventListener("keydown", allowPlayback, true);
  }
  HTMLMediaElement.prototype.play = function () {
    if (this instanceof HTMLAudioElement && this.src.endsWith("/audio/menu.ogg")) {
      window.menuTracks.add(this);
      if (blockAutoplay) {
        document.documentElement.dataset.autoplayBlocked = "true";
        return Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError"));
      }
    }
    return play.call(this);
  };
}

export function musicState(page: Page) {
  return page.evaluate(() => Array.from(window.menuTracks, track => ({
    playing: !track.paused && track.currentTime > 0,
    loop: track.loop,
    volume: Math.round(track.volume * 100),
  })));
}

export function watchArenaAudio() {
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const root = document.documentElement;
    // Compare decoded lengths to the samples fetched in this same browser.
    const key = this.loop ? "arenaLoops" : "clip" + Math.round((this.buffer?.duration ?? 0) * 1000);
    root.dataset[key] = String(Number(root.dataset[key] ?? 0) + 1);
    this.addEventListener("ended", () => {
      root.dataset[key] = String(Number(root.dataset[key]) - 1);
    }, { once: true });
    return start.apply(this, args);
  };
}

export async function sampleAttribute(page: Page, file: string) {
  return page.evaluate(async name => {
    const context = new OfflineAudioContext(2, 1, 48000);
    const response = await fetch("/audio/" + name + ".ogg");
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    return "data-clip" + Math.round(buffer.duration * 1000);
  }, file);
}
