// Identifiants lisibles dans les adresses. Fichier sans dépendance : utilisé aussi par les fonctions Netlify.
const tirets = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Identifiant d'un restaurant, ex. « analakely-pietra ». Garde sa forme d'origine (accents compris) :
// il est mémorisé dans le navigateur des clients (dernier restaurant choisi, dernière commande).
export const idResto = (ville, nom) => tirets(`${ville}-${nom}`.normalize("NFD"));

// Adresse d'une ville : « Nosy Be » → « nosy-be », accents retirés (/restaurants/nosy-be/).
export const slugVille = (ville) => tirets(String(ville || "").normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
