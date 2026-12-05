export const portfolioSkills = {
  "Front-End": [
    "HTML",
    "CSS",
    "JavaScript",
    "TypeScript",
    "React.js",
    "Next.js",
    "Tailwind CSS",
    "SASS/SCSS",
    "Bootstrap",
    "Redux",
    "Context API",
    "Framer Motion",
    "GSAP",
  ],
  "Back-End": [
    "Node.js",
    "Express.js",
    "REST APIs",
    "JWT",
    "OAuth 2.0",
    "Mongoose",
  ],
  "Databases": [
    "MongoDB",
    "PostgreSQL",
    "Supabase",
  ],
  "Tools & CMS": [
    "Git",
    "GitHub",
    "Vercel",
    "Render",
    "WordPress",
    "Headless CMS",
    "Webpack",
  ],
  "CS Fundamentals": [
    "OOP",
    "Data Structures",
    "Algorithms",
  ],
} as const;

export type PortfolioSkillGroup = keyof typeof portfolioSkills;
export type PortfolioSkill = (typeof portfolioSkills)[PortfolioSkillGroup][number];
