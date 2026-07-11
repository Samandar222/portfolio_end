import { FaTelegram } from "react-icons/fa";
import {
  RxGithubLogo,
  RxInstagramLogo,
  RxLinkedinLogo,
} from "react-icons/rx";

// Core / language skill shown as the intro row
export const SKILL_DATA = [
  {
    skill_name: "Python",
    image: "python.svg",
    width: 65,
    height: 65,
  },
  {
    skill_name: "Django",
    image: "django.svg",
    width: 75,
    height: 75,
  },
  {
    skill_name: "FastAPI",
    image: "fastapi.svg",
    width: 65,
    height: 65,
  },
  {
    skill_name: "Docker",
    image: "docker.png",
    width: 70,
    height: 70,
  },
  {
    skill_name: "PostgreSQL",
    image: "postgresql.png",
    width: 70,
    height: 70,
  },
  {
    skill_name: "Git",
    image: "git.svg",
    width: 65,
    height: 65,
  },
] as const;

export const SOCIALS = [
  {
    name: "GitHub",
    icon: RxGithubLogo,
    link: "https://github.com/Samandar222",
  },
  {
    name: "LinkedIn",
    icon: RxLinkedinLogo,
    link: "https://www.linkedin.com/in/samandar-safaraliyev-655913377/",
  },
  {
    name: "Instagram",
    icon: RxInstagramLogo,
    link: "https://instagram.com/safaraliyevsamandar22",
  },
  {
    name: "Telegram",
    icon: FaTelegram,
    link: "https://t.me/person_you_want",
  },
] as const;

// What the browser/UI shows first — everyday web basics
export const FRONTEND_SKILL = [
  {
    skill_name: "HTML",
    image: "html.png",
    width: 80,
    height: 80,
  },
  {
    skill_name: "CSS",
    image: "css.png",
    width: 80,
    height: 80,
  },
  {
    skill_name: "JavaScript",
    image: "js.png",
    width: 65,
    height: 65,
  },
  {
    skill_name: "TypeScript",
    image: "ts.png",
    width: 80,
    height: 80,
  },
  {
    skill_name: "Tailwind CSS",
    image: "tailwind.png",
    width: 80,
    height: 80,
  },
  {
    skill_name: "React",
    image: "react.png",
    width: 80,
    height: 80,
  },
  {
    skill_name: "Next.js",
    image: "next.png",
    width: 80,
    height: 80,
  },
] as const;

// Where the real work happens
export const BACKEND_SKILL = [
  {
    skill_name: "Python",
    image: "python.svg",
    width: 65,
    height: 65,
  },
  {
    skill_name: "Django",
    image: "django.svg",
    width: 75,
    height: 75,
  },
  {
    skill_name: "FastAPI",
    image: "fastapi.svg",
    width: 65,
    height: 65,
  },
  {
    skill_name: "Node.js",
    image: "node.png",
    width: 80,
    height: 80,
  },
  {
    skill_name: "PostgreSQL",
    image: "postgresql.png",
    width: 70,
    height: 70,
  },
  {
    skill_name: "MySQL",
    image: "mysql.png",
    width: 70,
    height: 70,
  },
  {
    skill_name: "MongoDB",
    image: "mongodb.png",
    width: 40,
    height: 40,
  },
  {
    skill_name: "Redis",
    image: "redis.svg",
    width: 65,
    height: 65,
  },
  {
    skill_name: "Graphql",
    image: "graphql.png",
    width: 80,
    height: 80,
  },
] as const;

// DevOps / tooling
export const FULLSTACK_SKILL = [
  {
    skill_name: "Docker",
    image: "docker.png",
    width: 70,
    height: 70,
  },
  {
    skill_name: "Git",
    image: "git.svg",
    width: 65,
    height: 65,
  },
  {
    skill_name: "Nginx",
    image: "nginx.svg",
    width: 65,
    height: 65,
  },
  {
    skill_name: "Linux",
    image: "linux.svg",
    width: 65,
    height: 65,
  },
  {
    skill_name: "Figma",
    image: "figma.png",
    width: 50,
    height: 50,
  },
] as const;

export const OTHER_SKILL = [
  {
    skill_name: "Go",
    image: "go.png",
    width: 60,
    height: 60,
  },
] as const;

export const PROJECTS = [
  {
    title: "Matematika Ustoz — Fullstack Platform",
    description:
      "Matematika o'quvchilari uchun yaratilgan fullstack ta'lim platformasi. Frontend va backend birlashtirilgan holda ishlab chiqilgan, real foydalanuvchilar uchun serverga chiqarilgan va ishlab turibdi.",
    image: "/projects/project-1.png",
    link: "https://matematika-ustoz-fullstack.vercel.app",
    github: "https://github.com/Samandar222/matematika-ustoz-fullstack",
  },
  {
    title: "Online Shop — Django",
    description:
      "Django asosida qurilgan to'liq funksional onlayn do'kon: mahsulotlar katalogi, savatcha, buyurtmalar va admin panel. Backend arxitekturasi va ma'lumotlar bazasi tuzilmasi puxta ishlab chiqilgan.",
    image: "/projects/project-2.png",
    link: "https://github.com/Samandar222/online_shop_django",
    github: "https://github.com/Samandar222/online_shop_django",
  },
  {
    title: "Blog REST API",
    description:
      "Blog platformasi uchun yaratilgan REST API: maqolalar, foydalanuvchilar va autentifikatsiya endpointlari. CRUD amallari va tokenga asoslangan avtorizatsiya bilan.",
    image: "/projects/project-3.png",
    link: "https://github.com/Samandar222/exam_7",
    github: "https://github.com/Samandar222/exam_7",
  },
] as const;

export const FOOTER_DATA = [
  {
    title: "Community",
    data: [
      {
        name: "GitHub",
        icon: RxGithubLogo,
        link: "https://github.com/Samandar222",
      },
      {
        name: "Telegram",
        icon: FaTelegram,
        link: "https://t.me/person_you_want",
      },
    ],
  },
  {
    title: "Social Media",
    data: [
      {
        name: "Instagram",
        icon: RxInstagramLogo,
        link: "https://instagram.com/safaraliyevsamandar22",
      },
      {
        name: "Linkedin",
        icon: RxLinkedinLogo,
        link: "https://www.linkedin.com/in/samandar-safaraliyev-655913377/",
      },
    ],
  },
  {
    title: "About",
    data: [
      {
        name: "About me",
        icon: null,
        link: "#about-me",
      },
      {
        name: "My projects",
        icon: null,
        link: "#projects",
      },
      {
        name: "Contact Me",
        icon: null,
        link: "mailto:safaraliyevsamandar5@gmail.com",
      },
    ],
  },
] as const;

export const NAV_LINKS = [
  {
    title: "About me",
    link: "#about-me",
  },
  {
    title: "Skills",
    link: "#skills",
  },
  {
    title: "Projects",
    link: "#projects",
  },
  {
    title: "Contact",
    link: "#contact",
  },
] as const;

export const LINKS = {
  sourceCode: "https://github.com/Samandar222",
};

export const PERSONAL_INFO = {
  name: "Safaraliyev Samandar",
  role: "Backend Developer",
  location: "Toshkent, O'zbekiston",
  email: "safaraliyevsamandar5@gmail.com",
  telegram: "https://t.me/person_you_want",
} as const;
