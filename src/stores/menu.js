import { ref } from "vue";

// Catégorie affichée dans la carte du menu. Les tuiles produits et le Pack Bomba la changent aussi.
export const categorie = ref("pizzas");

// Plat dont la photo est affichée en grand (null = fermé).
export const photoPlat = ref(null);
