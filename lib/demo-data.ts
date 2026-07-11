import type { Resume } from "@/types/resume";

/** Seed resume for the local dev store so the app demos well from first run. */
export function demoResume(userId: string): Resume {
  const now = new Date().toISOString();
  return {
    id: "demo-resume-1",
    userId,
    title: "Product Engineer — 2026",
    portfolioId: "alex-carter-demo",
    createdAt: now,
    updatedAt: now,
    data: {
      basics: {
        fullName: "Alex Carter",
        headline: "Product Engineer · Design systems & AI interfaces",
        email: "alex@example.com",
        phone: "+1 (415) 555-0114",
        location: "San Francisco, CA",
        website: "https://alexcarter.dev",
        linkedin: "https://linkedin.com/in/alexcarter",
        github: "https://github.com/alexcarter",
        summary:
          "<p>Product engineer with 7 years building design-led web applications. Shipped three zero-to-one products, led a design-system migration used by 40+ engineers, and now focused on AI-assisted authoring tools.</p>",
      },
      experience: [
        {
          id: "exp-1",
          company: "Northlight Labs",
          role: "Senior Product Engineer",
          location: "San Francisco, CA",
          startDate: "2022-03",
          endDate: "",
          current: true,
          highlights:
            "<ul><li>Led the rebuild of the editor surface serving 120k weekly users, cutting interaction latency by 38%.</li><li>Designed and shipped an AI drafting assistant that lifted trial-to-paid conversion by 11%.</li><li>Mentored four engineers to senior scope; ran the frontend guild.</li></ul>",
        },
        {
          id: "exp-2",
          company: "Fieldnote",
          role: "Product Engineer",
          location: "Remote",
          startDate: "2019-06",
          endDate: "2022-02",
          current: false,
          highlights:
            "<ul><li>Built the collaborative notes product from prototype to 30k MAU.</li><li>Introduced a token-based design system that halved UI defect reports.</li></ul>",
        },
      ],
      education: [
        {
          id: "edu-1",
          institution: "University of Washington",
          degree: "B.S.",
          field: "Computer Science",
          startDate: "2013",
          endDate: "2017",
          details: "Human-Computer Interaction focus; TA for the design studio course.",
        },
      ],
      skills: [
        {
          id: "sk-1",
          category: "Frontend",
          items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Motion"],
        },
        {
          id: "sk-2",
          category: "Product",
          items: ["Design systems", "Prototyping", "A/B testing", "Accessibility"],
        },
      ],
      projects: [
        {
          id: "prj-1",
          name: "Typecast",
          description:
            "Open-source specimen tool for comparing typeface pairings in real layouts. 2.1k GitHub stars.",
          url: "https://github.com/alexcarter/typecast",
          tech: ["React", "Canvas", "Vite"],
        },
      ],
    },
  };
}
