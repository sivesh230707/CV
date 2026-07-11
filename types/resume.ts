import { z } from "zod";

/** A date string like "2024-06" or free text like "Present". */
const dateStr = z.string().max(40);

export const basicsSchema = z.object({
  fullName: z.string().max(120),
  headline: z.string().max(160),
  email: z.string().max(160),
  phone: z.string().max(60),
  location: z.string().max(120),
  website: z.string().max(300),
  linkedin: z.string().max(300),
  github: z.string().max(300),
  /** Rich text (sanitized HTML from Tiptap). */
  summary: z.string().max(5000),
});

export const experienceSchema = z.object({
  id: z.string(),
  company: z.string().max(160),
  role: z.string().max(160),
  location: z.string().max(120),
  startDate: dateStr,
  endDate: dateStr,
  current: z.boolean(),
  /** Rich text bullet list (sanitized HTML from Tiptap). */
  highlights: z.string().max(8000),
});

export const educationSchema = z.object({
  id: z.string(),
  institution: z.string().max(160),
  degree: z.string().max(160),
  field: z.string().max(160),
  startDate: dateStr,
  endDate: dateStr,
  details: z.string().max(2000),
});

export const skillGroupSchema = z.object({
  id: z.string(),
  category: z.string().max(80),
  items: z.array(z.string().max(60)).max(30),
});

export const projectSchema = z.object({
  id: z.string(),
  name: z.string().max(160),
  description: z.string().max(4000),
  url: z.string().max(300),
  tech: z.array(z.string().max(40)).max(20),
});

export const resumeDataSchema = z.object({
  basics: basicsSchema,
  experience: z.array(experienceSchema).max(20),
  education: z.array(educationSchema).max(10),
  skills: z.array(skillGroupSchema).max(12),
  projects: z.array(projectSchema).max(15),
});

export const resumeSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string().min(1).max(160),
  /** Public identifier used in /p/[portfolioId] and the QR code. */
  portfolioId: z.string(),
  data: resumeDataSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Basics = z.infer<typeof basicsSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ResumeData = z.infer<typeof resumeDataSchema>;
export type Resume = z.infer<typeof resumeSchema>;

export function emptyResumeData(): ResumeData {
  return {
    basics: {
      fullName: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
      summary: "",
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
  };
}
