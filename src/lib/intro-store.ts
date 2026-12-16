import { useSyncExternalStore } from "react";

/** Shared flag: has the cinematic intro handed over to the website yet? */
let revealed = false;
const listeners = new Set<() => void>();

export function setSiteRevealed() {
  if (revealed) return;
  revealed = true;
  listeners.forEach((l) => l());
}

export function useSiteRevealed() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => revealed,
    () => false,
  );
}

/** The intro plays on every full page load of `/`; this only stops replays on in-app navigation. */
let introPlayed = false;
export const hasIntroPlayed = () => introPlayed;
export const markIntroPlayed = () => {
  introPlayed = true;
};

/** Runs in <head> before first paint so the site never flashes before the intro. */
/** Set by CinematicIntro once React has taken over; the boot failsafe checks it. */
export const INTRO_STARTED_FLAG = "__bsIntroStarted";

// Failsafe: if the app never hydrates (slow network, script error) the visitor must not be left
// on a black screen — after 10s without the intro starting, reveal the site.
export const INTRO_BOOT_SCRIPT = `try{var d=document.documentElement;var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(r){d.classList.add('intro-skip')}else if(location.pathname==='/'){d.classList.add('intro-pending');setTimeout(function(){if(!window.${INTRO_STARTED_FLAG}){d.classList.remove('intro-pending');d.classList.add('intro-skip')}},10000)}}catch(e){}`;
