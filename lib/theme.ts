/** The only key this site stores. */
export const THEME_KEY = "latch-theme";
export const CANVAS = { light: "#f4f1ea", dark: "#121210" };

// Runs in <head> before the first paint: the saved choice, else the system setting. It also owns the
// theme-color tag, so React never renders one that could disagree.
export const THEME_SCRIPT = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}
if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
d.dataset.theme=t;d.style.colorScheme=t;
var m=document.createElement("meta");m.name="theme-color";m.content=t==="dark"?"${CANVAS.dark}":"${CANVAS.light}";document.head.appendChild(m)})()`;
