/** The Radar guide: how to get a job at a Colombian startup. General information, not legal advice. */

export const GUIDE_CATEGORIES = ["Before you apply", "Vetting a company", "Getting in the door", "The interview process", "The offer"] as const;
export type GuideCategory = (typeof GUIDE_CATEGORIES)[number];

export type Article = { slug: string; title: string; dek: string; category: GuideCategory; minutes: number; sections: { h: string; p: string[] }[] };

export const ARTICLES: Article[] = [
  {
    slug: "startups-vs-corporates",
    title: "Startups vs corporates vs consultancies",
    dek: "What actually changes day to day, what you give up, and why the risk is smaller than it sounds.",
    category: "Before you apply",
    minutes: 6,
    sections: [
      { h: "What changes day to day", p: ["At a large company your job is a slice of a process someone else designed. At a startup, the process often doesn't exist yet, so part of your job is inventing it.", "Expect fewer meetings about meetings, faster decisions and a much shorter line between your work and a customer seeing it."] },
      { h: "What you give up", p: ["Structured training, a clear promotion ladder and a brand name that opens doors for you. Some startups also pay less in cash than a multinational in Bogotá.", "You also give up certainty: priorities can change in a week, and a company can run out of money."] },
      { h: "Why the risk is smaller than it sounds", p: ["If a startup closes, the skills don't. People who've owned real outcomes early are hired quickly, often into bigger roles than they left.", "The real risk is staying somewhere you're not learning. Two years of ownership at a startup can be worth five of watching from the sidelines."] },
    ],
  },
  {
    slug: "which-stage-fits",
    title: "Pre-seed, seed, Series A: which stage fits you?",
    dek: "Each stage is a different job, even with the same title. Here's how to pick.",
    category: "Before you apply",
    minutes: 5,
    sections: [
      { h: "Pre-seed and seed", p: ["A handful of people. You'll do your job plus three others. Pay is lower, ownership is highest and the founders are your managers.", "Good if you like ambiguity and want to learn fast. Hard if you need clear direction."] },
      { h: "Series A", p: ["The model works and money arrived to grow it. Teams double in a year. You'll build the first real version of your function.", "Good if you want ownership with a little more safety."] },
      { h: "Series B and later", p: ["More process, specialised roles, managers who've done it before. Closer to a corporate, but still faster.", "Good for learning from experienced people while things still move quickly."] },
    ],
  },
  {
    slug: "reading-the-runway",
    title: "How to tell if a startup has money",
    dek: "Runway, the last raise and the questions that get you real answers.",
    category: "Vetting a company",
    minutes: 5,
    sections: [
      { h: "Ask about runway, plainly", p: ["“How many months of runway do you have?” is a normal question. Twelve months or more is comfortable; under six means a raise or revenue has to come soon.", "A good founder answers clearly. Dodging the question is an answer too."] },
      { h: "Look at the last raise", p: ["When it happened and how much tells you a lot. A seed round from two years ago with no news since deserves a follow-up question."] },
      { h: "Revenue beats funding", p: ["Ask whether customers pay and whether that's growing. A company that earns money depends less on the next round."] },
    ],
  },
  {
    slug: "talk-to-the-team",
    title: "Talk to the team before you sign",
    dek: "The fastest way to know what working there is like is to ask people who already do.",
    category: "Vetting a company",
    minutes: 4,
    sections: [
      { h: "Ask for a call with a future teammate", p: ["Not the founder, not HR: someone who'd sit next to you. Most startups say yes, and the ones that don't are telling you something."] },
      { h: "Questions worth asking", p: ["What happened the last time something broke? Who decides what you work on? How many people have left in the last year, and why?"] },
    ],
  },
  {
    slug: "the-cold-message",
    title: "The cold message that gets answered",
    dek: "Founders read their messages. Most of what they get is easy to ignore. Yours doesn't have to be.",
    category: "Getting in the door",
    minutes: 5,
    sections: [
      { h: "Keep it to five lines", p: ["Who you are in one line. Why this company in one line, with something specific. What you'd do in the first month. A link to proof. A simple ask."] },
      { h: "Show, don't list", p: ["A short teardown of their onboarding, a prototype, a list of ten leads in their market: any of these beats a CV. It shows you've already started."] },
      { h: "Follow up once", p: ["One polite follow-up after a week is fine. After that, move on and keep building proof."] },
    ],
  },
  {
    slug: "no-experience",
    title: "Getting a startup job without startup experience",
    dek: "Students, career changers and people from corporates: how to make the jump.",
    category: "Getting in the door",
    minutes: 6,
    sections: [
      { h: "Start where the work is", p: ["Operations, sales and customer success roles hire more people from outside tech than engineering does, and they're often the fastest way in."] },
      { h: "Use internships on purpose", p: ["A good internship at a seed-stage startup is a three-month trial for both sides. Treat it like the job you want."] },
      { h: "Translate your experience", p: ["Don't say what your title was; say what changed because you were there. Numbers help, even small ones."] },
    ],
  },
  {
    slug: "the-interview-loop",
    title: "What a startup interview loop looks like",
    dek: "From the first call to the paid trial: each stage and what they're checking.",
    category: "The interview process",
    minutes: 7,
    sections: [
      { h: "The first call", p: ["Usually 30 minutes with a founder. They're checking motivation and whether you understand what the company does. Have one sharp question ready."] },
      { h: "The task", p: ["A take-home or a live exercise. Keep it to the time they suggest, explain your choices and say what you'd do with more time."] },
      { h: "The trial", p: ["Some startups offer a paid trial week. It's normal, but it should be paid and have a clear end date."] },
    ],
  },
  {
    slug: "contracts-in-colombia",
    title: "Startup contracts in Colombia, explained",
    dek: "Indefinido, fijo, prestación de servicios, salario integral: what each means for you.",
    category: "The offer",
    minutes: 8,
    sections: [
      { h: "Término indefinido", p: ["A permanent employment contract. You get social security, prima, cesantías, interest on cesantías and paid vacations on top of your salary. It's the most protective option."] },
      { h: "Término fijo", p: ["Employment with an end date. Same benefits while it lasts. Ask how renewals work."] },
      { h: "Prestación de servicios", p: ["You're a contractor, not an employee. You pay your own social security and there's no prima or cesantías. Compare offers on take-home pay after those costs, not the headline number."] },
      { h: "Salario integral", p: ["Only for higher salaries. Benefits are folded into one larger monthly amount. Check the current minimum with an accountant or official sources; it changes every year."] },
      { h: "A note", p: ["This is general information, not legal advice. Rules change; check details with a professional before you sign."] },
    ],
  },
  {
    slug: "equity-basics",
    title: "Equity and stock options, in plain words",
    dek: "What a grant really means, vesting, the cliff and the questions to ask.",
    category: "The offer",
    minutes: 6,
    sections: [
      { h: "Options are a right to buy", p: ["Most startups give options: the right to buy shares later at today's price. They're worth something only if the company grows and there's an exit or a buyback."] },
      { h: "Vesting and the cliff", p: ["A common setup is four years with a one-year cliff: nothing for the first year, then a quarter, then the rest monthly."] },
      { h: "Ask these", p: ["What percentage of the company is this? What was the price at the last round? What happens to my options if I leave? Get the answers in writing."] },
    ],
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);
