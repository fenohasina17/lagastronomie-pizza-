// Distance à vol d'oiseau entre deux points GPS, en kilomètres (formule de haversine).
export function distanceKm(a, b) {
  const rad = (d) => d * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export const formatDistance = (km) => km < 1 ? `${Math.round(km * 1000 / 50) * 50} m` : `${km < 10 ? km.toFixed(1).replace(".", ",") : Math.round(km)} km`;

// Demande la position au navigateur. Rejette avec un message lisible par le client.
export function maPosition() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("Votre navigateur ne permet pas la localisation."));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject(new Error(e.code === 1
        ? "Vous avez refusé la localisation. Choisissez votre ville ci-dessous."
        : "Impossible de vous localiser pour le moment. Choisissez votre ville ci-dessous.")),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 },
    );
  });
}
