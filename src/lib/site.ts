export const siteNav = [
  { href: "/about", label: "About" },
  { href: "/why-breakfast", label: "Why Breakfast" },
  { href: "/our-model", label: "Our Model" },
  { href: "/pilot", label: "Our Pilot" },
  { href: "/impact", label: "Impact" },
  { href: "/stories", label: "Stories" },
  { href: "/contact", label: "Contact" },
] as const;

export const modelSteps = [
  { title: "Identify schools", body: "Meet school leaders and understand their students' breakfast needs." },
  { title: "Agree on breakfast", body: "Choose suitable, safe breakfast options together with each school." },
  { title: "Partner for food", body: "Work with food suppliers and businesses for fairly priced or donated supply." },
  { title: "Organise packing", body: "Volunteers pack and quality check every breakfast package." },
  { title: "Deliver", body: "Breakfast reaches participating schools before the first bell." },
  { title: "Schools distribute", body: "Teachers manage distribution, the way that works best for their students." },
  { title: "Record everything", body: "Every delivery, cost and piece of feedback is recorded and verified." },
  { title: "Review & grow", body: "We learn, improve and expand responsibly, one school at a time." },
] as const;

export const impactMetrics = [
  { label: "Breakfasts delivered", note: "Confirmed by the school on receipt" },
  { label: "Schools supported", note: "Schools with at least one confirmed delivery" },
  { label: "Students reached", note: "Counted using a published, agreed method" },
  { label: "Cost per breakfast", note: "Operating cost ÷ breakfasts delivered" },
  { label: "Volunteer hours", note: "From recorded attendance" },
  { label: "Food partner contributions", note: "Donated value at agreed unit rates" },
  { label: "Delivery reliability", note: "Delivered on time ÷ deliveries planned" },
  { label: "Food wastage", note: "Damaged or unused items recorded at packing" },
  { label: "School feedback", note: "Collected after each delivery cycle" },
] as const;

export const contact = {
  email: "sharath@firstbreakfast.in",
  phone: "+91 96060 62029",
  phoneHref: "tel:+919606062029",
  address: "Tiptur, Karnataka",
} as const;

export const socials = [
  { label: "Instagram", href: "https://www.instagram.com/firstbreakfast.in/" },
  { label: "Facebook", href: "https://www.facebook.com/share/1KeNWzSerz/" },
] as const;

export const audiences = [
  { id: "schools", title: "Schools", body: "Request a conversation and share your school's breakfast needs.", cta: "Request a conversation", image: "/images/classroom-young.webp" },
  { id: "volunteer", title: "Volunteers", body: "Pack, check and deliver. Pick the mornings that suit you.", cta: "Volunteer with us", image: "/images/volunteers-packing.webp" },
  { id: "partner", title: "Food partners", body: "Fruit suppliers, juice makers, nutrition brands and distributors.", cta: "Become a food partner", image: "/images/fruit-plate.webp" },
  { id: "csr", title: "Corporate / CSR", body: "Funding, product donations and employee volunteering days.", cta: "Partner with us", image: "/images/volunteers-boxes.webp" },
  { id: "mentors", title: "Mentors & advisors", body: "Operations, nutrition, food safety, technology and governance.", cta: "Offer your expertise", image: "/images/classroom-desks.webp" },
] as const;

export const breakfastItems = [
  { name: "One fruit", body: "Seasonal and fresh: bananas to start, sourced from local markets.", image: "/images/fruit-cut.webp", tag: "Vitamins & fibre" },
  { name: "One nutty bar", body: "Individually wrapped for energy that lasts until lunch.", image: "/images/granola-bar.webp", tag: "Energy till lunch" },
  { name: "One juice", body: "A 200 ml fruit juice pack with no added sugar.", image: "/images/oranges.webp", tag: "No added sugar" },
] as const;

export const stories = [
  { slug: "designing-the-first-package", tag: "Pilot journal", title: "Designing our first breakfast package", excerpt: "Why we chose one fruit, one nutty bar and one juice, and what we ruled out.", image: "/images/fruit-plate.webp", read: "4 min read" },
  { slug: "listening-to-teachers", tag: "Schools", title: "What teachers told us about the first hour of school", excerpt: "Conversations with school leaders shaped how and when breakfast arrives.", image: "/images/classroom-girls.webp", read: "5 min read" },
  { slug: "inside-a-packing-session", tag: "Volunteers", title: "Inside a Saturday packing session", excerpt: "Counting, checking expiry dates and packing: the quiet work behind every breakfast.", image: "/images/volunteers-bags.webp", read: "3 min read" },
] as const;

export const faqs = [
  { q: "Who does First Breakfast support?", a: "Students at participating schools in and around Tiptur, Karnataka. We work with each school at an aggregate level. We never collect individual children's names, photos or personal details." },
  { q: "What is in a breakfast package?", a: "Our first package is one fruit, one nutty bar and one juice. Packages can vary by region and season as we grow, and every package is quality checked before delivery." },
  { q: "How do you make sure breakfasts actually arrive?", a: "Every delivery is confirmed by the school on receipt. We only count a breakfast as delivered after that confirmation, never a planned breakfast." },
  { q: "Can I donate money?", a: "Not yet. We will only open public donations once our legal and banking position has been confirmed. Until then, you can help by volunteering or partnering with us." },
  { q: "Do volunteers visit schools?", a: "Some do, for delivery and coordination. Anyone visiting a school goes through our safeguarding and school approval process first." },
  { q: "My company wants to help. Where do we start?", a: "Use the Corporate / CSR form on the Get Involved page. We will set up a conversation about funding, product donations or employee volunteering." },
] as const;

export const storyBodies: Record<string, string[]> = {
  "designing-the-first-package": [
    "Before a single breakfast is delivered, we had to decide what a breakfast actually is. It needed to be nutritious, safe without refrigeration for a few hours, quick for teachers to hand out, and affordable enough to sustain.",
    "We settled on three simple items: one fruit, one nutty bar and one juice. Fruit brings freshness and fibre; the bar brings lasting energy; the juice is easy to consume quickly before class.",
    "We ruled out anything that needed heating, cutting or plates. The goal is that a teacher can distribute breakfast in minutes. We also record allergen information for every product, because nutty bars are not right for every child, and schools need to know.",
    "Crucially, the package is not fixed in code. Our operations platform treats it as data, so different regions can have different packages as we grow.",
  ],
  "listening-to-teachers": [
    "Teachers notice hunger first. In early conversations, school leaders described students who struggle to settle in the first hour, often the hour when core lessons are taught.",
    "Those conversations shaped our model. Schools tell us how many students may need support (as one number for the whole school; we never collect individual details), which days work, and exactly where deliveries should arrive.",
    "Most importantly, schools manage distribution themselves, in the way that works for their students and preserves dignity. Our job is to make sure breakfast reliably arrives, on time, in the right quantity.",
  ],
  "inside-a-packing-session": [
    "A packing session starts with a number: how many breakfast packages a school needs. Our platform turns that into exact item quantities and checks we have enough in stock.",
    "Volunteers then work through a six point checklist: quantities verified, expiry dates checked, allergen information checked, packaging checked, storage requirements followed and the final count confirmed.",
    "Anything damaged is recorded as wastage, so we can learn and reduce it. Only when the checklist is complete is the batch marked as packed and ready for dispatch.",
    "It's quiet, careful work, and it's what makes every breakfast trustworthy.",
  ],
};
