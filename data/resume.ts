/**
 * View model for the CV (/resume, the PDF and resume.md).
 * Everything comes from the other data files; this only selects and
 * formats what is relevant for a short, Harvard-style CV.
 */
import { careers } from "./careers";
import { projects } from "./projects";
import { stack } from "./stack";
import { frameworks } from "./frameworks";
import { knowledge } from "./knowledge";
import { achievements } from "./achievements";
import { resumeSummary } from "./summary";
import { profile } from "./profile";
import { skillsContent } from "./skills";

export interface ResumeExperience {
  company: string;
  tagline: string;
  role: string;
  dates: string;
  bullets: string[];
}

export interface ResumeLine {
  label: string;
  text: string;
  meta?: string;
}

/** A name with an optional date, so the CV can style the date apart. */
export interface ResumeDatedEntry {
  name: string;
  date?: string;
}

export interface ResumeRecognitionLine extends ResumeLine {
  entries: ResumeDatedEntry[];
}

const monthPattern = /\b(January|February|March|April|June|July|August|September|October|November|December)\b/g;

/** Shortens month names to three letters ("August 2021" → "Aug 2021") so right-aligned dates line up. */
const shortMonths = (text: string) => text.replace(monthPattern, (month) => month.slice(0, 3));

const withoutTrailingPeriod = (text: string) => text.replace(/\.$/, "");

const formatEntries = (text: string | string[][]) =>
  Array.isArray(text)
    ? text.map(([title, date]) => `${title} (${shortMonths(date)})`).join(", ")
    : text;

export const resumeProfile = profile;

export { resumeSummary };

export const resumeExperience: ResumeExperience[] = careers.map((career) => ({
  company: career.company,
  tagline: career.tagline,
  role: withoutTrailingPeriod(career.functions),
  dates: shortMonths(`${career.startDate} – ${career.endDate ?? "Present"}`),
  bullets: career.achievements
    .map((achievement) => achievement.resume)
    .filter((bullet): bullet is string => Boolean(bullet)),
}));

export const resumeProjects = projects;

/** Most relevant first (content/skills.yml → cvOrder); groups not listed keep their data order after these. */
const skillOrder = skillsContent.cvOrder;

const skillRank = (title: string) => {
  const index = skillOrder.indexOf(title);
  return index === -1 ? skillOrder.length : index;
};

export const resumeSkills: ResumeLine[] = [...stack, ...frameworks]
  .filter((item) => item.resume)
  .sort((a, b) => skillRank(a.title) - skillRank(b.title))
  .map((item) => ({ label: item.title, text: item.resume as string }));

export const resumeEducation: ResumeLine[] = knowledge
  .flatMap((section) => section.items)
  .filter((item) => item.resume)
  .map((item) => ({
    label: item.badge ? `${item.title} (${item.badge.toLowerCase()})` : item.title,
    text: formatEntries(item.text),
    meta: item.footer && shortMonths(item.footer),
  }));

export const resumeRecognition: ResumeRecognitionLine[] = achievements
  .flatMap((section) => section.items)
  .filter((item) => item.resume)
  .map((item) => ({
    label: item.title,
    text: item.footer
      ? `${formatEntries(item.text)} (${shortMonths(item.footer)})`
      : formatEntries(item.text),
    entries: Array.isArray(item.text)
      ? item.text.map(([name, date]) => ({ name, date: shortMonths(date) }))
      : [{ name: item.text, date: item.footer && shortMonths(item.footer) }],
  }));
