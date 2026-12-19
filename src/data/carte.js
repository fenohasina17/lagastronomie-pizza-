// Carte et prix repris de la carte officielle (décembre 2026). Prix en Ariary.
// Formats de prix :
//   prix: 12000                      → un seul prix
//   prix: [35000, 25000]             → pizza GM (grand modèle) / MM (moyen modèle)
//   variantes: [["Sucrée", 12000]]   → plusieurs versions d'un même plat
//   apartir: true                    → « à partir de »
const GASTRO = {
  menu: {
    pizzas: [
      { nom: "Pizza du mois : Pistou", desc: "Sauce pistou, saucisse fumée, terrine de viande, poivron rouge, fromage, pepperoni.", prix: 35000, tag: "Pizza du mois" },
      { nom: "Pizza Moitié-Moitié", desc: "Deux recettes au choix sur une même pizza.", prix: 35000, tag: "Nouveau" },
      { nom: "Margherita", desc: "Mozzarella, parmesan, coulis de tomate, olives, herbes.", prix: [30000, 20000] },
      { nom: "Spéciale La Gastronomie Pizza", desc: "Crevettes, poulet, saucisse de volaille fumée, mozzarella, grana, coulis de tomate, crème fraîche.", prix: [35000, 25000], tag: "Signature" },
      { nom: "Spéciale Fumée", desc: "Lardons, saucisses de Francfort, gasy et de volaille fumées, mozzarella, grana, sauce barbecue, crème fraîche, origan.", prix: [30000, 20000] },
      { nom: "4 Formaggi", desc: "Mozzarella, cheddar, grana, fromage fondu, crème fraîche, herbes.", prix: [35000, 25000] },
      { nom: "Turque", desc: "Poulet épicé façon turque, mozzarella, grana, coulis de tomate, oignons, oignon vert, brunoise, olives, origan.", prix: [35000, 25000] },
      { nom: "Frutta di Mare", desc: "Boulettes de poisson, crevettes, miettes de thon, coulis de tomate, mozzarella, grana, crème fraîche.", prix: [35000, 25000] },
      { nom: "Forestière", desc: "Poulet, champignons de Paris, maïs doux, coulis de tomate, mozzarella, grana, crème fraîche.", prix: [30000, 20000] },
      { nom: "Viande Gourmande", desc: "Mortadelle, poulet, jambon, saucisse de Francfort, coulis de tomate, mozzarella, grana, crème fraîche.", prix: [35000, 25000], tag: "Best-seller" },
      { nom: "Paysanne", desc: "Lardons fumés, saucisse de Francfort fumée, coulis de tomate, parmesan, mozzarella, fromage local, origan.", prix: [30000, 20000] },
      { nom: "3 Saucisses", desc: "Saucisses de volaille, de Francfort et gasy fumées, coulis de tomate, mozzarella, grana, crème fraîche, sauce barbecue.", prix: [35000, 25000] }
    ],
    fastfood: [
      { nom: "Chicken Burger", prix: 13000, tag: "Nouveau" },
      { nom: "Beef Burger", prix: 8000 },
      { nom: "Burger Double Steak", prix: 13000 },
      { nom: "Tacos", variantes: [["Sans porc", 13000], ["Avec porc", 14000]] },
      { nom: "Sandwich au thon et maïs doux", prix: 12000 },
      { nom: "Sandwich jambon fromage", prix: 12000 },
      { nom: "Sandwich kebab", prix: 12000 },
      { nom: "Panini", prix: 12000 },
      { nom: "Frites", prix: 4000 },
      { nom: "Pack Bomba", desc: "Burger, tacos, sambos, frites, boisson et sauces.", prix: 32000, tag: "À partager" }
    ],
    plats: [
      { nom: "Assiette Kebab", prix: 17000 },
      { nom: "Assiette Big Love", prix: 15000 },
      { nom: "Mine Sao poulet / spéciale", prix: 14000 },
      { nom: "Soupe Tamatave", prix: 15000 },
      { nom: "Cuisse de poulet grillée + frites", prix: 20000 },
      { nom: "Steak frites", prix: 20000 },
      { nom: "Plat rapide", prix: 20000, apartir: true },
      { nom: "Gratin aux fruits de mer", prix: 15000 },
      { nom: "Assiette Sambos", prix: 10000 },
      { nom: "Assiette de nems (avec porc)", prix: 10000 },
      { nom: "Crêpe", variantes: [["Sucrée", 12000], ["Salée", 14000]] }
    ],
    boissons: [
      { nom: "Jus naturel", prix: 3500, tag: "Maison" },
      { nom: "Jus en bouteille", desc: "Mojito, tamarin spécial, grenadelle.", prix: 3500 },
      { nom: "Milk-shake", prix: 7000 },
      { nom: "Smoothie", prix: 7000 },
      { nom: "Yaourt à boire", prix: 2000 }
    ],
    desserts: [
      { nom: "Glace en barquette", desc: "Pépite Crock, 350 g.", prix: 12000, tag: "Nouveau" },
      { nom: "Glace en cornet", prix: 5000 },
      { nom: "Glace en pot", variantes: [["PM", 5000], ["GM", 7000]] },
      { nom: "Gâteau", variantes: [["La portion", 10000], ["Entier", 100000]] },
      { nom: "Yaourt fait maison", prix: 2000, tag: "Maison" },
      { nom: "Poongy", prix: 1500 }
    ]
  },

  // Une note affichée sous certaines catégories du menu.
  notes: {
    pizzas: "Pizzas cuites au feu de bois · GM = grand modèle · MM = moyen modèle",
    plats: "Barquette rouge pour les plats à emporter :\u00a0+\u00a03\u00a0000\u00a0Ar"
  },

  // Liste du site actuel : les adresses précises et téléphones par point de vente restent à collecter.
  restos: [
    ["Antananarivo", "Analakely – Pietra"], ["Antananarivo", "Analakely – Arcades"], ["Antananarivo", "By Pass Drive (Alasora)", "drive"],
    ["Antananarivo", "67 ha"], ["Antananarivo", "Bypass"], ["Antananarivo", "Analamahitsy"], ["Antananarivo", "Andoharanofotsy"],
    ["Antananarivo", "Sabotsy Namehana"], ["Antananarivo", "Andranomena"], ["Antananarivo", "Mahamasina"], ["Antananarivo", "Soanierana"],
    ["Antananarivo", "Antanimora"], ["Antananarivo", "Ankadindramamy"], ["Antananarivo", "Ampitatafika"], ["Antananarivo", "Tanjombato"],
    ["Antananarivo", "Antanimena", "historique"], ["Antananarivo", "Itaosy"], ["Antananarivo", "Ivato"], ["Antananarivo", "Talatamaty"],
    ["Toamasina", "Tanambao V"], ["Toamasina", "Bateau Ivre"], ["Toamasina", "Bazary Kely"], ["Toamasina", "Bazary Be"],
    ["Mahajanga", "Bord de mer"], ["Mahajanga", "Cathédrale"], ["Mahajanga", "Tsaramandroso"],
    ["Nosy Be", "Hell-Ville"], ["Nosy Be", "Hell-Ville Centre (parking Dar es Salam)"],
    ["Antsiranana", "Diégo"], ["Fianarantsoa", "Fianarantsoa"], ["Toliara", "Tuléar"],
    ["Antsirabe", "Impérial"], ["Antsirabe", "Cathédrale"], ["Antsirabe", "Ambohimena"],
    ["Morondava", "Morondava"], ["Ihosy", "Ihosy"]
  ]
};

export const { menu, notes, restos } = GASTRO;
