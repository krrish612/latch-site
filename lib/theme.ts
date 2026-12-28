/** The only two keys this site stores. */
export const THEME_KEY = "latch-theme";
export const SNOW_KEY = "latch-snow";
export const CANVAS = { light: "#f4f1ea", dark: "#121210" };

// Runs in <head> before the first paint: the saved choices, else the system settings. It also owns the
// theme-color tag, so React never renders one that could disagree.
export const THEME_SCRIPT = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}
if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
d.dataset.theme=t;d.style.colorScheme=t;
var m=document.createElement("meta");m.name="theme-color";m.content=t==="dark"?"${CANVAS.dark}":"${CANVAS.light}";document.head.appendChild(m);
var s;try{s=localStorage.getItem("${SNOW_KEY}")}catch(e){}
if(s!=="on"&&s!=="off")s=matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on";
d.dataset.snow=s})()`;

/** Calls back when the theme or the snow setting on <html> changes. */
export function onRootChange(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme", "data-snow"] });
  return () => observer.disconnect();
}
