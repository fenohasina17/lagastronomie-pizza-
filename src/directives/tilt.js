import { calm, finePointer } from "../motion.js";

// v-tilt : la carte s'incline en 3D en suivant la souris (variables CSS --rx / --ry).
export const tilt = {
  mounted(el) {
    if (calm || !finePointer) return;
    el._tiltMove = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 10}deg`);
      el.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - .5) * 10}deg`);
    };
    el._tiltLeave = () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); };
    el.addEventListener("pointermove", el._tiltMove);
    el.addEventListener("pointerleave", el._tiltLeave);
  },
  unmounted(el) {
    if (!el._tiltMove) return;
    el.removeEventListener("pointermove", el._tiltMove);
    el.removeEventListener("pointerleave", el._tiltLeave);
  },
};
