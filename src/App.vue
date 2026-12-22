<script setup>
import PromoBanniere from "./components/PromoBanniere.vue";
import SiteHeader from "./components/SiteHeader.vue";
import HeroSection from "./components/HeroSection.vue";
import TapesBand from "./components/TapesBand.vue";
import ProductsBento from "./components/ProductsBento.vue";
import ServicesSection from "./components/ServicesSection.vue";
import MenuSection from "./components/MenuSection.vue";
import PackBomba from "./components/PackBomba.vue";
import StorySection from "./components/StorySection.vue";
import RestaurantsSection from "./components/RestaurantsSection.vue";
import FranchiseSection from "./components/FranchiseSection.vue";
import SiteFooter from "./components/SiteFooter.vue";
import CartButton from "./components/CartButton.vue";
import CommandeDrawer from "./components/CommandeDrawer.vue";
import AssistantChat from "./components/AssistantChat.vue";
</script>

<template>
  <a class="skip" href="#contenu">Aller au contenu</a>
  <PromoBanniere />
  <SiteHeader />
  <main id="contenu">
    <HeroSection />
    <TapesBand />
    <ProductsBento />
    <ServicesSection />
    <MenuSection />
    <PackBomba />
    <StorySection />
    <RestaurantsSection />
    <FranchiseSection />
  </main>
  <SiteFooter />
  <CartButton />
  <CommandeDrawer />
  <AssistantChat />
</template>
