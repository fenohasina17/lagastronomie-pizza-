<script setup>
import { nbRestos, nbVilles } from "../data/restos.js";
</script>

<template>
  <section class="section story" id="histoire">
    <div class="wrap story-grid">
      <div class="story-art" v-reveal aria-hidden="true">
        <!-- Illustration : le kiosque de 2001 -->
        <svg class="kiosk" viewBox="0 0 320 300">
          <defs>
            <pattern id="planks" width="18" height="300" patternUnits="userSpaceOnUse"><rect width="18" height="300" fill="#b0702f"/><path d="M17 0v300" stroke="#7a4518" stroke-width="2"/><path d="M6 40q2 6 0 12M10 160q2 6 0 12M5 240q2 6 0 12" stroke="#8a5220" stroke-width="1.5" fill="none"/></pattern>
            <pattern id="stripes" width="40" height="60" patternUnits="userSpaceOnUse"><rect width="20" height="60" fill="#E61B21"/><rect x="20" width="20" height="60" fill="#fff"/></pattern>
            <radialGradient id="glow" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#ffd76b" stop-opacity=".55"/><stop offset="1" stop-color="#ffd76b" stop-opacity="0"/></radialGradient>
          </defs>
          <ellipse cx="160" cy="282" rx="150" ry="14" fill="#000" opacity=".35"/>
          <circle cx="160" cy="150" r="150" fill="url(#glow)"/>
          <rect x="50" y="110" width="220" height="168" fill="url(#planks)" stroke="#2a1608" stroke-width="4" rx="4"/>
          <rect x="72" y="140" width="176" height="74" fill="#2a1608" rx="4"/>
          <rect x="78" y="146" width="164" height="62" fill="#3d2010"/>
          <path d="M110 196h18l4 12h-26zM150 190a14 6 0 1028 0a14 6 0 10-28 0" fill="#d9a400" stroke="#2a1608" stroke-width="3"/>
          <path d="M190 172c8 0 14 6 14 14h-28c0-8 6-14 14-14z" fill="#E61B21" stroke="#2a1608" stroke-width="3"/>
          <path d="M118 170q4-10 0-18M130 172q4-10 0-18" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"><animate attributeName="opacity" values=".2;.8;.2" dur="2.4s" repeatCount="indefinite"/></path>
          <rect x="60" y="214" width="200" height="16" fill="#d9a400" stroke="#2a1608" stroke-width="4" rx="3"/>
          <path d="M30 112 L60 60 H260 L290 112 Z" fill="url(#stripes)" stroke="#2a1608" stroke-width="4" stroke-linejoin="round"/>
          <path d="M30 112 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0" fill="#E61B21" stroke="#2a1608" stroke-width="4" stroke-linejoin="round"/>
          <rect x="96" y="22" width="128" height="40" rx="6" fill="#F1C534" stroke="#2a1608" stroke-width="4" transform="rotate(-3 160 42)"/>
          <text x="160" y="51" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="26" fill="#2a1608" transform="rotate(-3 160 42)">PIZZA</text>
          <path d="M262 150 l40 -90" stroke="#7a4518" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="306" cy="52" rx="16" ry="20" fill="#c98a4a" stroke="#2a1608" stroke-width="3" transform="rotate(24 306 52)"/>
          <text x="160" y="262" text-anchor="middle" font-family="Permanent Marker, cursive" font-size="20" fill="#fff8e4">Antanimena · 2001</text>
        </svg>
        <p class="note note-kiosk">9 m², 3 marmites, 2 pelles à pizza</p>
      </div>
      <div>
        <h2 class="display-sm" v-reveal>D'une cabane de 9&nbsp;m² à <span class="hl-yellow-text">la plus grande chaîne</span> de Madagascar</h2>
        <p v-reveal>En 2001, Ambinintsoa Randrianaivo, dit <strong>Chef Mbinina</strong>, ouvre un petit kiosque en bois à Antanimena avec sa femme : trois marmites de sauce, deux pelles à pizza et une idée fixe, la pizza à emporter pour tous.</p>
        <p v-reveal>Vingt-cinq ans plus tard, La Gastronomie Pizza est présente dans {{ nbRestos }} restaurants et dans les grandes villes de l'île, avec ses propres unités de production. La recette, elle, n'a pas changé : des sauces au goût malgache, des portions généreuses et des prix pour tout le monde.</p>
        <ol class="timeline">
          <li v-reveal><b>2001</b><span>Premier kiosque à Antanimena, Antananarivo.</span></li>
          <li v-reveal><b>2008</b><span>Chef Mbinina reçoit le Trophée des jeunes entrepreneurs.</span></li>
          <li v-reveal><b>Aujourd'hui</b><span>{{ nbRestos }} restaurants dans {{ nbVilles }} villes, de Diégo à Tuléar, et 2 000 à 3 000 pizzas servies chaque jour.</span></li>
          <li v-reveal><b>Demain</b><span>La marque se développe en franchise, à Madagascar et à l'international.</span></li>
        </ol>
      </div>
    </div>
  </section>
</template>
