import { calm } from "../motion.js";

// v-reveal : l'élément apparaît en glissant quand il entre dans l'écran.
let index = 0;
const io = !calm && "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" })
  : null;

export const reveal = {
  mounted(el) {
    el.classList.add("reveal");
    if (!io) { el.classList.add("is-in"); return; }
    el.style.transitionDelay = `${(index++ % 4) * 80}ms`;
    io.observe(el);
  },
  unmounted(el) { io?.unobserve(el); },
};
