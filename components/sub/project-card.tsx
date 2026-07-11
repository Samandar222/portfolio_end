import Image from "next/image";
import Link from "next/link";
import { RxExternalLink, RxGithubLogo } from "react-icons/rx";

type ProjectCardProps = {
  src: string;
  title: string;
  description: string;
  link: string;
  github?: string;
};

export const ProjectCard = ({
  src,
  title,
  description,
  link,
  github,
}: ProjectCardProps) => {
  return (
    <div className="relative overflow-hidden rounded-lg shadow-lg border border-[#2A0E61] flex flex-col">
    <Image
      src={src}
      alt={title}
      width={1920}
      height={1080}
      unoptimized
      className="w-full h-auto object-cover aspect-video"
    />
      <div className="relative p-4 flex flex-col flex-1">
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
        <p className="mt-2 text-gray-300 flex-1">{description}</p>

        <div className="flex items-center gap-4 mt-4">
          <Link
            href={link}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-1 text-sm text-purple-300 hover:text-purple-400 transition"
          >
            <RxExternalLink /> Demo / Sayt
          </Link>
          {github && (
            <Link
              href={github}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-1 text-sm text-gray-300 hover:text-white transition"
            >
              <RxGithubLogo /> Kod
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
