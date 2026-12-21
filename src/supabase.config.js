// Projet Supabase qui contient le menu et les restaurants (voir README, « Interface admin »).
// Ces deux valeurs sont publiques par nature : la sécurité repose sur les règles
// de la base (lecture pour tous, écriture réservée aux admins), pas sur le secret de la clé.
// Supabase → Project Settings → API : « Project URL » et clé « anon » / « publishable ».
// Tant qu'elles sont vides, le site utilise les fichiers de src/data/ (menu/*.json, restaurants.json).
export const SUPABASE_URL = "https://iftnyebhrdsvrgxqsxtc.supabase.co";
export const SUPABASE_KEY = "sb_publishable_3wq-nOJEGVT4K7SBMfaeTQ_15r6yK2X";
