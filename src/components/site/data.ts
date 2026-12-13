export const SITE = {
  name: "Ґрунь",
  tagline: "Колочава · Карпати",
  host: "Василь",
  hostFull: "Василь Гайдук",
  phone: "+380 (00) 000-00-00",
  phoneHref: "tel:+380000000000",
  instagram: "https://www.instagram.com/",
  telegram: "https://t.me/",
  price: "18 000 ₴",
  priceNum: 18000,
  guests: 16,
  rooms: 8,
  checkIn: "15:00",
  checkOut: "11:00",
  village: "Колочава",
  address: "Ґрунь, присілок Горб, 7, с. Колочава, Закарпатська обл.",
  coords: { lat: 48.4305, lng: 23.6985 },
};

export const SECTIONS = [
  { id: "holovna", label: "Головна" },
  { id: "dim", label: "Дім" },
  { id: "kompleks", label: "Про комплекс" },
  { id: "hospodar", label: "Господар" },
  { id: "vidpochynok", label: "Відпочинок" },
  { id: "daty", label: "Бронювання" },
  { id: "de-my", label: "Де ми" },
] as const;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${SITE.coords.lat},${SITE.coords.lng}`;
export const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${SITE.coords.lat},${SITE.coords.lng}`;
