// Points de vente.
//   lat / lng : position GPS, utilisée pour proposer les restaurants les plus proches du client.
//               ⚠️ Positions APPROXIMATIVES (centre du quartier) : à remplacer par la vraie
//               position de chaque restaurant (clic droit sur Google Maps → copier les coordonnées).
//   whatsapp  : numéro WhatsApp qui reçoit les commandes, au format international sans « + » ni espaces.
//               Tant qu'il est vide, la commande part sur le numéro général (WHATSAPP_GENERAL).
//   telephone : numéro qui reçoit les SMS et les appels des clients sans WhatsApp, même format.
//               Tant qu'il est vide, c'est le numéro général (TELEPHONE_GENERAL).
//   flag      : "drive" ou "historique" (petit badge sur la carte du restaurant).
export const WHATSAPP_GENERAL = "261320735026";
export const TELEPHONE_GENERAL = "261320735026";

export const restos = [
  { ville: "Antananarivo", nom: "Analakely – Pietra", lat: -18.9068, lng: 47.5254 },
  { ville: "Antananarivo", nom: "Analakely – Arcades", lat: -18.9081, lng: 47.5243 },
  { ville: "Antananarivo", nom: "By Pass Drive (Alasora)", flag: "drive", lat: -18.9590, lng: 47.5660 },
  { ville: "Antananarivo", nom: "67 ha", lat: -18.9010, lng: 47.5130 },
  { ville: "Antananarivo", nom: "Bypass", lat: -18.9480, lng: 47.5610 },
  { ville: "Antananarivo", nom: "Analamahitsy", lat: -18.8700, lng: 47.5600 },
  { ville: "Antananarivo", nom: "Andoharanofotsy", lat: -18.9850, lng: 47.5330 },
  { ville: "Antananarivo", nom: "Sabotsy Namehana", lat: -18.8360, lng: 47.5850 },
  { ville: "Antananarivo", nom: "Andranomena", lat: -18.8770, lng: 47.5080 },
  { ville: "Antananarivo", nom: "Mahamasina", lat: -18.9180, lng: 47.5240 },
  { ville: "Antananarivo", nom: "Soanierana", lat: -18.9330, lng: 47.5200 },
  { ville: "Antananarivo", nom: "Antanimora", lat: -18.9260, lng: 47.5350 },
  { ville: "Antananarivo", nom: "Ankadindramamy", lat: -18.8940, lng: 47.5560 },
  { ville: "Antananarivo", nom: "Ampitatafika", lat: -18.9300, lng: 47.4900 },
  { ville: "Antananarivo", nom: "Tanjombato", lat: -18.9600, lng: 47.5290 },
  { ville: "Antananarivo", nom: "Antanimena", flag: "historique", lat: -18.8990, lng: 47.5240 },
  { ville: "Antananarivo", nom: "Itaosy", lat: -18.9230, lng: 47.4780 },
  { ville: "Antananarivo", nom: "Ivato", lat: -18.8000, lng: 47.4800 },
  { ville: "Antananarivo", nom: "Talatamaty", lat: -18.8350, lng: 47.4850 },
  { ville: "Toamasina", nom: "Tanambao V", lat: -18.1550, lng: 49.3950 },
  { ville: "Toamasina", nom: "Bateau Ivre", lat: -18.1600, lng: 49.4100 },
  { ville: "Toamasina", nom: "Bazary Kely", lat: -18.1450, lng: 49.4030 },
  { ville: "Mahajanga", nom: "Bord de mer", lat: -15.7200, lng: 46.3080 },
  { ville: "Mahajanga", nom: "Cathédrale", lat: -15.7180, lng: 46.3150 },
  { ville: "Mahajanga", nom: "Tsaramandroso", lat: -15.7050, lng: 46.3250 },
  { ville: "Nosy Be", nom: "Hell-Ville", lat: -13.4030, lng: 48.2690 },
  { ville: "Nosy Be", nom: "Hell-Ville Centre (parking Dar es Salam)", lat: -13.4010, lng: 48.2710 },
  { ville: "Antsiranana", nom: "Diégo", lat: -12.2790, lng: 49.2910 },
  { ville: "Fianarantsoa", nom: "Fianarantsoa", lat: -21.4530, lng: 47.0860 },
  { ville: "Toliara", nom: "Tuléar", lat: -23.3500, lng: 43.6670 },
  { ville: "Antsirabe", nom: "Impérial", lat: -19.8650, lng: 47.0330 },
  { ville: "Antsirabe", nom: "Cathédrale", lat: -19.8700, lng: 47.0300 },
  { ville: "Antsirabe", nom: "Ambohimena", lat: -19.8500, lng: 47.0400 },
  { ville: "Morondava", nom: "Morondava", lat: -20.2840, lng: 44.2830 },
  { ville: "Ihosy", nom: "Ihosy", lat: -22.4000, lng: 46.1170 },
].map((r) => ({ ...r, id: `${r.ville}-${r.nom}`.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-") }));

// Compteurs affichés sur le site (haut de page, histoire) : ils suivent la liste ci-dessus.
export const nbRestos = restos.length;
export const nbVilles = new Set(restos.map((r) => r.ville)).size;
