export const site = {
  name: "CAZ-Coach",
  tagline: "Every session, sorted.",
  description:
    "Build a complete cricket training session in 30 seconds: animated drill diagrams, age-group safe ball levels, Pitch Mode with voice cues, a season planner and squad tracker. Built for volunteer and club coaches.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.caz-coach.co.za",
  /** public contact address; set NEXT_PUBLIC_CONTACT_EMAIL in Vercel */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "info@raz-coach.co.za",
  /** shown on the site; must match the Polar product and first-year discount behind POLAR_CHECKOUT_LINK */
  price: "$29",
  renewalPrice: "$49.99",
  tiktokUrl: "https://www.tiktok.com/@raz69148",
  /** sister app */
  rugbyUrl: "https://www.raz-coach.co.za",
};
