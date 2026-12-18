export const site = {
  name: "CAZ-Coach",
  tagline: "Every session, sorted.",
  description:
    "Build a complete cricket training session in 30 seconds: animated drill diagrams, age-group safe ball levels, Pitch Mode with voice cues, a season planner and squad tracker. Built for volunteer and club coaches.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.caz-coach.co.za",
  /** public contact address; set NEXT_PUBLIC_CONTACT_EMAIL in Vercel */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "info@raz-coach.co.za",
  /** hosted Polar checkout links  */
  checkout: {
    founder: "https://buy.polar.sh/polar_cl_RXobHR024urgnMdWovaPELMWFLfc4P5Qm2xPP2wkyiw",
    pro: "https://buy.polar.sh/polar_cl_sOzEwEvlsoNJDxD0k6Ob9iMLk2z9wTQv6VjGm3ExLnY",
  },
  tiktokUrl: "https://www.tiktok.com/@raz69148",
  /** sister app */
  rugbyUrl: "https://www.raz-coach.co.za",
};
