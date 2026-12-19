import { onMounted, onBeforeUnmount } from "vue";
import { calm } from "../motion.js";

// Appelle `cb` à chaque défilement, au plus une fois par image (requestAnimationFrame).
export function useScrollFrame(cb) {
  if (calm) return;
  let ticking = false;
  const run = () => { ticking = false; cb(); };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  onMounted(() => { addEventListener("scroll", onScroll, { passive: true }); cb(); });
  onBeforeUnmount(() => removeEventListener("scroll", onScroll));
}
