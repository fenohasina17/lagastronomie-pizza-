<script setup>
const services = [
  { titre: "Sur place", texte: "Nos restaurants vous accueillent tous les jours, en famille ou entre amis.", icon: '<path d="M8 40V22h32v18M4 22l6-12h28l6 12M16 40V30h16v10"/>' },
  { titre: "Livraison", texte: "Appelez-nous, on vous livre chaud et vite, chez vous ou au bureau.", icon: '<circle cx="12" cy="36" r="5"/><circle cx="36" cy="36" r="5"/><path d="M17 36h14M12 31l6-13h10l4 9h6M24 12h8v6"/>' },
  { titre: "À emporter", texte: "Commandez au comptoir et repartez avec votre repas en quelques minutes.", icon: '<path d="M10 16h28l-3 26H13zM18 16v-4a6 6 0 0112 0v4"/>' },
  { titre: "Drive", texte: "Service rapide sans sortir de la voiture, comme au By Pass.", icon: '<path d="M6 32v-8l5-10h26l5 10v8zM6 32v6h6v-6M36 32v6h6v-6"/><circle cx="14" cy="27" r="2"/><circle cx="34" cy="27" r="2"/>' },
];
</script>

<template>
  <section class="section services">
    <div class="wrap">
      <header class="title-center">
        <h2 class="display-sm" v-reveal>Votre commande, <span class="hl-red">vous la préférez comment&nbsp;?</span></h2>
      </header>
      <ol class="service-path">
        <li v-for="s in services" :key="s.titre" class="service" v-reveal>
          <span class="service-ico"><svg viewBox="0 0 48 48" aria-hidden="true" v-html="s.icon"></svg></span>
          <h3>{{ s.titre }}</h3>
          <p>{{ s.texte }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>
