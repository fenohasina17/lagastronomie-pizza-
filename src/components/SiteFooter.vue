<script setup>
import { HORAIRES, plageLisible } from "../data/livraison.js";
import { restos, pageVille } from "../data/restos.js";
const villes = [...new Set(restos.map((r) => r.ville))];
const annee = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <img src="/img/logo-300.webp" srcset="/img/logo-300.webp 300w, /img/logo.webp 640w" sizes="150px" alt="La Gastronomie Pizza" width="150" height="93" class="footer-logo" loading="lazy">
        <p class="note">Bon appétit&nbsp;!</p>
        <p>Tous les jours, {{ plageLisible(HORAIRES) }}.</p>
      </div>
      <div>
        <h3>Contact</h3>
        <a class="contact-line" href="tel:+261320735026">
          <span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.6a1 1 0 01-.25 1z"/></svg></span>
          <span><small>Téléphone</small>+261 32 07 350 26</span>
        </a>
        <a class="contact-line" href="mailto:info@lagastronomiepizza.com">
          <span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 6l9 7 9-7" fill="none" stroke="currentColor" stroke-width="2"/></svg></span>
          <span><small>Email</small>info@lagastronomiepizza.com</span>
        </a>
      </div>
      <div>
        <h3>Informations</h3>
        <ul class="footer-links">
          <li><a href="#">Politique de confidentialité</a></li>
          <li><a href="#">Conditions d'utilisation</a></li>
          <li><a href="#">Mentions légales</a></li>
          <li><a href="#">Cookies et données</a></li>
        </ul>
      </div>
      <div>
        <h3>Social</h3>
        <p>Rejoignez-nous sur</p>
        <div class="socials">
          <a href="https://www.facebook.com/la.gastronomie.pizza" aria-label="Facebook" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 00-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"/></svg></a>
          <a href="https://www.instagram.com/lagastronomie_pizza" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3"/></svg></a>
          <a href="https://www.tiktok.com/@lagastronomiepizza" aria-label="TikTok" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M16 3c.4 2.6 2 4.2 4.5 4.4v3.3a8 8 0 01-4.4-1.4V15a6 6 0 11-6-6v3.4a2.7 2.7 0 102.7 2.7V3z"/></svg></a>
          <a href="https://www.linkedin.com/company/la-gastronomie-pizza-officiel" aria-label="LinkedIn" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M4 9h4v12H4zM6 3a2 2 0 110 4 2 2 0 010-4zM10 9h4v1.7c.6-1 1.9-2 3.8-2 3.6 0 4.2 2.4 4.2 5.4V21h-4v-6c0-1.4 0-3.2-2-3.2s-2.2 1.5-2.2 3.1V21h-4z"/></svg></a>
        </div>
      </div>
    </div>
    <nav class="wrap footer-villes" aria-label="Nos restaurants par ville">
      <a href="/restaurants/">Nos restaurants</a> :
      <template v-for="(v, i) in villes" :key="v"><a :href="pageVille(v)">{{ v }}</a><span v-if="i < villes.length - 1" aria-hidden="true"> · </span></template>
    </nav>
    <p class="copyright">© {{ annee }} La Gastronomie Pizza – Tous droits réservés</p>
  </footer>
</template>
