export const THEME_STORAGE_KEY = "theme";
export const THEME_CHANGE_EVENT = "themechange";

export type Theme = "light" | "dark";

// Runs before hydration (see layout.tsx) so the correct theme is applied
// before first paint — avoids a flash of the wrong theme. Defaults to dark
// whenever nothing is stored, per the site's dark-first design (the hero
// and contact particle effects read more vivid against black).
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark');}catch(e){}})();`;
