export const site = {
  name: "VB Software Solutions",
  shortName: "VB Software",
  tagline: "Smart solutions for your business growth.",
  phoneDisplay: "+91 83281 82328",
  phoneHref: "tel:+918328182328",
  email: "vbsoftwaresolutions.founder@gmail.com",
  locations: "Ravulapalem and Visakhapatnam, Andhra Pradesh",
  serviceArea: "Clients across India, with remote and on site support",
  hours: "Monday to Saturday, 10:00 to 19:00 IST",
  riskLine: "Free consultation, no obligation.",
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export type ServiceIcon =
  | "receipt"
  | "code"
  | "phone"
  | "restaurant"
  | "pen"
  | "globe"
  | "cart"
  | "squares";

export type Service = {
  slug: string;
  title: string;
  icon: ServiceIcon;
  price: string;
  blurb: string;
  detail: string;
};

export const services: Service[] = [
  {
    slug: "billing-pos",
    title: "Billing systems and POS",
    icon: "receipt",
    price: "From ₹10,000",
    blurb: "Point of sale, invoices, and inventory that match how your counter works.",
    detail:
      "Efficient point of sale systems, invoice generation, and inventory management for shops, restaurants, and growing businesses.",
  },
  {
    slug: "custom-software",
    title: "Custom software",
    icon: "code",
    price: "From ₹15,000",
    blurb: "Web apps, CRM, and desktop tools built around your process.",
    detail:
      "Custom enterprise software, web applications, CRM systems, and desktop solutions designed for your team.",
  },
  {
    slug: "mobile-apps",
    title: "Mobile app development",
    icon: "phone",
    price: "Price on request",
    blurb: "iOS and Android apps, built native or cross platform.",
    detail:
      "iOS and Android mobile apps and cross platform solutions with clear, intuitive interfaces.",
  },
  {
    slug: "restaurant-billing",
    title: "Restaurant billing system",
    icon: "restaurant",
    price: "Price on request",
    blurb: "Smart ordering, kitchen display, inventory, delivery, and loyalty in one system.",
    detail:
      "Our advanced restaurant billing system covers smart ordering, inventory and analytics, delivery and loyalty, contactless payments, kitchen display systems, and customer CRM.",
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX design",
    icon: "pen",
    price: "Price on request",
    blurb: "Clear screens and flows that your customers understand fast.",
    detail: "Interface and experience design for websites, apps, and dashboards.",
  },
  {
    slug: "website-development",
    title: "Website development",
    icon: "globe",
    price: "From ₹5,000",
    blurb: "Landing pages and business websites that load fast and look sharp.",
    detail:
      "Landing pages, starter sites, and business websites that present your brand clearly and work on every screen.",
  },
  {
    slug: "ecommerce",
    title: "Ecommerce",
    icon: "cart",
    price: "Price on request",
    blurb: "Online stores with catalogs, cart, payments, and order tracking.",
    detail:
      "Custom ecommerce websites with product catalogs, cart and checkout, payment options, and an admin dashboard for orders.",
  },
  {
    slug: "digital-solutions",
    title: "Digital solutions",
    icon: "squares",
    price: "Price on request",
    blurb: "Dashboards, integrations, and small tools that save time.",
    detail:
      "Practical digital tools, integrations, and dashboards that connect your systems and cut manual work.",
  },
];

export const maintenanceNote = "Maintenance and retainer plans from ₹1,000 per month.";

export const pricing: { name: string; price: string; note: string }[] = [
  {
    name: "Landing page or starter site",
    price: "From ₹5,000",
    note: "A clear one page website or starter site that works on every screen.",
  },
  {
    name: "Billing and invoicing system",
    price: "₹10,000 to ₹15,000",
    note: "Point of sale, invoice generation, and inventory management.",
  },
  {
    name: "Web app or custom tooling",
    price: "₹15,000 to ₹20,000",
    note: "A custom web application or internal tool built around your workflow.",
  },
  {
    name: "Maintenance and retainer",
    price: "From ₹1,000 per month",
    note: "Updates, fixes, and small changes after launch.",
  },
];

export const pricingNote =
  "Mobile apps, ecommerce stores, UI/UX design, and the restaurant billing system are quoted after a free consultation.";

export type Benefit = { icon: ServiceIcon; title: string; body: string };

export const benefits: Benefit[] = [
  {
    icon: "receipt",
    title: "Billing your team can rely on",
    body: "Point of sale, invoices, and stock in one system.",
  },
  {
    icon: "code",
    title: "Software shaped around your process",
    body: "Web apps, CRM, and desktop tools that fit your daily work.",
  },
  {
    icon: "phone",
    title: "Apps customers keep using",
    body: "iOS and Android apps with clean UI and UX.",
  },
  {
    icon: "squares",
    title: "One team from idea to launch",
    body: "Design, build, launch, and support under one roof.",
  },
];

export const steps = [
  {
    number: "01",
    title: "Book a free consultation",
    body: "Pick a 30 minute slot, Monday to Saturday, 10:00 to 19:00 IST. Tell us what your business needs.",
  },
  {
    number: "02",
    title: "Get a plan and quote",
    body: "You get clear scope, a timeline, and a price before work starts.",
  },
  {
    number: "03",
    title: "We build, you review",
    body: "We share progress as we go. Follow updates, files, and invoices from your customer login.",
  },
];

export const stats = [
  { value: "2+", label: "Projects delivered" },
  { value: "2", label: "Featured clients" },
  { value: "Pan India", label: "Remote and on site support" },
];

export type Client = { name: string; work: string; testimonial?: string };

/*
 * Testimonial note: the quote below was sent by the founder as a placeholder.
 * Confirm client approval before the site goes live.
 */
export const clients: Client[] = [
  {
    name: "Amaravathi Ice Factory",
    work: "Billing systems and POS",
    testimonial:
      "Fast delivery and reliable billing setup that streamlined our daily operations.",
  },
  {
    name: "AR Spicy Darbar",
    work: "Restaurant billing system",
  },
];

export const faqs: { question: string; answer: string }[] = [
  {
    question: "What does a project cost?",
    answer:
      "A landing page or starter site starts at ₹5,000. A billing and invoicing system is ₹10,000 to ₹15,000. A web app or custom tool is ₹15,000 to ₹20,000. Maintenance and retainer plans start at ₹1,000 per month. Mobile apps, ecommerce stores, and other work get a custom quote after your free consultation.",
  },
  {
    question: "How long does a project take?",
    answer:
      "It depends on the scope. You get a clear timeline in your quote before work starts.",
  },
  {
    question: "Where are you based, and do you work outside Andhra Pradesh?",
    answer:
      "We are based in Ravulapalem and Visakhapatnam, Andhra Pradesh. We serve clients across India with remote and on site support.",
  },
  {
    question: "Do you build restaurant billing systems?",
    answer:
      "Yes. Our restaurant billing system covers smart ordering, inventory and analytics, delivery and loyalty, contactless payments, kitchen display systems, and customer CRM.",
  },
  {
    question: "Do you build both iOS and Android apps?",
    answer:
      "Yes. We build native and cross platform apps for iOS and Android, with UI and UX design included.",
  },
  {
    question: "Can I track my project progress?",
    answer:
      "Yes. Once we accept your project, we email your login details. Your account shows project status, updates and files, invoices, and messages.",
  },
  {
    question: "How do I book a free consultation?",
    answer:
      "Use the booking form to pick a 30 minute slot, Monday to Saturday, 10:00 to 19:00 IST. You get a confirmation email right away.",
  },
  {
    question: "What happens after I book?",
    answer:
      "Your request goes to our team, and we review your details before the call. We use the call to understand your needs and suggest the right solution.",
  },
];
