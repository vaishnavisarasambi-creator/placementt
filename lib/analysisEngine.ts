import { ExtractedSkills, SkillCategories } from "./skillExtractor";
import { CompanyIntel, RoundMapping, inferCompanyIntel, generateRoundMapping } from "./companyIntel";

export interface ChecklistItem {
  text: string;
  completed: boolean;
}

export interface RoundChecklist {
  round: string;
  title: string;
  items: ChecklistItem[];
}

export interface DayPlan {
  day: number;
  title: string;
  tasks: string[];
}

export interface AnalysisResult {
  extractedSkills: ExtractedSkills;
  checklist: RoundChecklist[];
  plan: DayPlan[];
  questions: string[];
  readinessScore: number;
  companyIntel: CompanyIntel | null;
  roundMapping: RoundMapping[];
}

function generateChecklist(skills: ExtractedSkills): RoundChecklist[] {
  const hasSkill = (category: keyof SkillCategories, skill?: string) => {
    if (skill) {
      return skills.categories[category].some((s) => s.toLowerCase().includes(skill.toLowerCase()));
    }
    return skills.categories[category].length > 0;
  };

  const round1: ChecklistItem[] = [
    { text: "Review aptitude formulas (quantitative)", completed: false },
    { text: "Practice logical reasoning puzzles", completed: false },
    { text: "Study verbal ability concepts", completed: false },
    { text: "Take 2-3 mock aptitude tests", completed: false },
    { text: "Review basic grammar and comprehension", completed: false },
  ];

  const round2: ChecklistItem[] = [
    { text: "Revise arrays, strings, and linked lists", completed: false },
    { text: "Practice tree and graph problems", completed: false },
    { text: "Study dynamic programming patterns", completed: false },
    { text: "Review sorting and searching algorithms", completed: false },
    { text: "Solve 5+ problems on each topic", completed: false },
  ];

  if (hasSkill("coreCS", "OOP")) {
    round2.push({ text: "Review OOP concepts: inheritance, polymorphism, encapsulation", completed: false });
  }
  if (hasSkill("coreCS", "DBMS")) {
    round2.push({ text: "Study SQL queries and normalization", completed: false });
  }
  if (hasSkill("coreCS", "OS")) {
    round2.push({ text: "Review OS concepts: processes, threads, memory management", completed: false });
  }

  const round3: ChecklistItem[] = [
    { text: "Prepare project explanations (STAR method)", completed: false },
    { text: "Review your tech stack deeply", completed: false },
    { text: "Practice explaining system architecture", completed: false },
  ];

  if (hasSkill("web", "React")) {
    round3.push({ text: "Review React hooks, state management, and lifecycle", completed: false });
    round3.push({ text: "Understand Virtual DOM and reconciliation", completed: false });
  }
  if (hasSkill("web", "Node.js")) {
    round3.push({ text: "Study Node.js event loop and async programming", completed: false });
  }
  if (hasSkill("data", "SQL")) {
    round3.push({ text: "Practice complex SQL queries and optimization", completed: false });
  }
  if (hasSkill("cloudDevOps", "AWS")) {
    round3.push({ text: "Review AWS services: EC2, S3, Lambda, RDS", completed: false });
  }
  if (hasSkill("testing")) {
    round3.push({ text: "Understand testing frameworks and TDD principles", completed: false });
  }

  // Add language-specific items
  if (hasSkill("languages", "Java")) {
    round3.push({ text: "Review Java collections, multithreading, and JVM", completed: false });
  }
  if (hasSkill("languages", "Python")) {
    round3.push({ text: "Study Python data structures and list comprehensions", completed: false });
  }
  if (hasSkill("languages", "JavaScript")) {
    round3.push({ text: "Review JS closures, promises, and ES6+ features", completed: false });
  }

  const round4: ChecklistItem[] = [
    { text: "Prepare 'Tell me about yourself' response", completed: false },
    { text: "Research company background and values", completed: false },
    { text: "Prepare 3-5 questions to ask the interviewer", completed: false },
    { text: "Practice behavioral questions (STAR format)", completed: false },
    { text: "Review salary negotiation strategies", completed: false },
    { text: "Prepare answers for 'Why this company?'", completed: false },
    { text: "Plan your career goals narrative", completed: false },
    { text: "Mock HR interview with friend/mentor", completed: false },
  ];

  return [
    { round: "Round 1", title: "Aptitude / Basics", items: round1 },
    { round: "Round 2", title: "DSA + Core CS", items: round2 },
    { round: "Round 3", title: "Tech Interview", items: round3 },
    { round: "Round 4", title: "Managerial / HR", items: round4 },
  ];
}

function generatePlan(skills: ExtractedSkills): DayPlan[] {
  const hasSkill = (category: keyof SkillCategories, skill?: string) => {
    if (skill) {
      return skills.categories[category].some((s) => s.toLowerCase().includes(skill.toLowerCase()));
    }
    return skills.categories[category].length > 0;
  };

  const plan: DayPlan[] = [
    {
      day: 1,
      title: "Basics + Core CS",
      tasks: [
        "Review computer science fundamentals",
        hasSkill("coreCS", "OOP") ? "Deep dive into OOP concepts with examples" : "Study basic programming concepts",
        hasSkill("coreCS", "DBMS") ? "Revise database normalization and SQL basics" : "Learn database fundamentals",
        "Solve 5 aptitude problems",
      ].filter(Boolean) as string[],
    },
    {
      day: 2,
      title: "Core CS Continued",
      tasks: [
        hasSkill("coreCS", "OS") ? "Study OS: processes, threads, scheduling" : "Review system fundamentals",
        hasSkill("coreCS", "Networks") ? "Revise networking: OSI model, TCP/IP" : "Learn basic networking concepts",
        "Practice verbal reasoning questions",
        "Take 1 mock aptitude test",
      ].filter(Boolean) as string[],
    },
    {
      day: 3,
      title: "DSA + Coding Practice",
      tasks: [
        "Revise arrays, strings, and hashing",
        "Practice linked list problems (3-4)",
        "Study stack and queue applications",
        "Solve 5 LeetCode easy problems",
      ],
    },
    {
      day: 4,
      title: "Advanced DSA",
      tasks: [
        "Practice tree traversals and BST problems",
        "Study graph algorithms: BFS, DFS",
        "Revise dynamic programming patterns",
        "Solve 3 medium difficulty problems",
      ],
    },
    {
      day: 5,
      title: "Project + Resume Alignment",
      tasks: [
        "Update resume with relevant keywords",
        "Prepare project explanations using STAR",
        hasSkill("web") ? "Review frontend/backend architecture of your projects" : "Document your project workflows",
        "Align projects with JD requirements",
        "Create a project demo script",
      ].filter(Boolean) as string[],
    },
    {
      day: 6,
      title: "Mock Interview Questions",
      tasks: [
        "Practice 10 technical questions aloud",
        hasSkill("web", "React") ? "Review React interview questions" : "",
        hasSkill("data", "SQL") ? "Practice SQL query writing" : "",
        hasSkill("cloudDevOps") ? "Study cloud architecture questions" : "",
        "Record yourself answering questions",
        "Identify and work on weak areas",
      ].filter((t): t is string => t !== ""),
    },
    {
      day: 7,
      title: "Revision + Weak Areas",
      tasks: [
        "Revise all notes and flashcards",
        "Focus on topics you found difficult",
        "Take 1 full mock interview",
        "Review company-specific questions",
        "Prepare questions to ask interviewer",
        "Rest and stay confident!",
      ],
    },
  ];

  return plan;
}

function generateQuestions(skills: ExtractedSkills): string[] {
  const hasSkill = (category: keyof SkillCategories, skill?: string) => {
    if (skill) {
      return skills.categories[category].some((s) => s.toLowerCase().includes(skill.toLowerCase()));
    }
    return skills.categories[category].length > 0;
  };

  const questions: string[] = [];

  // Core CS questions
  if (hasSkill("coreCS", "DSA")) {
    questions.push("How would you optimize search in sorted data? Explain binary search vs linear search.");
    questions.push("Explain the time and space complexity of quicksort and mergesort.");
  }
  if (hasSkill("coreCS", "OOP")) {
    questions.push("Explain the four pillars of OOP with real-world examples.");
    questions.push("What is the difference between abstraction and encapsulation?");
  }
  if (hasSkill("coreCS", "DBMS")) {
    questions.push("Explain database normalization and its different forms.");
    questions.push("What are ACID properties and why are they important?");
  }
  if (hasSkill("coreCS", "OS")) {
    questions.push("Explain the difference between process and thread.");
    questions.push("How does virtual memory work?");
  }

  // Language-specific questions
  if (hasSkill("languages", "Java")) {
    questions.push("Explain Java's garbage collection mechanism.");
    questions.push("What is the difference between String, StringBuilder, and StringBuffer?");
  }
  if (hasSkill("languages", "Python")) {
    questions.push("Explain Python's GIL and its implications.");
    questions.push("What are decorators in Python and how do they work?");
  }
  if (hasSkill("languages", "JavaScript") || hasSkill("languages", "TypeScript")) {
    questions.push("Explain closures in JavaScript with an example.");
    questions.push("What is the event loop and how does it handle async operations?");
  }

  // Web development questions
  if (hasSkill("web", "React")) {
    questions.push("Explain state management options in React. When would you use Context vs Redux?");
    questions.push("What is the Virtual DOM and how does React use it for optimization?");
    questions.push("Explain React hooks and their rules.");
  }
  if (hasSkill("web", "Node.js")) {
    questions.push("Explain the Node.js event loop with examples.");
    questions.push("How would you handle errors in an Express.js application?");
  }
  if (hasSkill("web", "REST") || hasSkill("web", "GraphQL")) {
    questions.push("Compare REST vs GraphQL. When would you choose one over the other?");
  }

  // Data questions
  if (hasSkill("data", "SQL")) {
    questions.push("Explain indexing in databases and when it helps vs hurts performance.");
    questions.push("Write a SQL query to find the second highest salary.");
    questions.push("What are JOINs and explain different types?");
  }
  if (hasSkill("data", "MongoDB")) {
    questions.push("When would you choose MongoDB over a relational database?");
    questions.push("Explain the concept of sharding in MongoDB.");
  }

  // Cloud/DevOps questions
  if (hasSkill("cloudDevOps", "AWS")) {
    questions.push("Explain the difference between EC2, Lambda, and ECS.");
    questions.push("How would you design a highly available architecture on AWS?");
  }
  if (hasSkill("cloudDevOps", "Docker")) {
    questions.push("What is the difference between a Docker image and container?");
    questions.push("How does Docker networking work?");
  }

  // Testing questions
  if (hasSkill("testing")) {
    questions.push("Explain the difference between unit, integration, and e2e testing.");
    questions.push("What is TDD and what are its benefits?");
  }

  // General questions if few skills detected
  if (questions.length < 5) {
    questions.push("Tell me about a challenging project you worked on and how you solved it.");
    questions.push("How do you approach debugging a complex issue?");
    questions.push("Explain the difference between HTTP and HTTPS.");
    questions.push("What is your approach to learning new technologies?");
  }

  // Limit to 10 questions
  return questions.slice(0, 10);
}

export function calculateReadinessScore(
  skills: ExtractedSkills,
  companyName: string,
  role: string,
  jdLength: number
): number {
  let score = 35;

  // +5 per detected category (max 30)
  const categoryBonus = Math.min(skills.categoriesPresent.length * 5, 30);
  score += categoryBonus;

  // +10 if company name provided
  if (companyName && companyName.trim().length > 0) {
    score += 10;
  }

  // +10 if role provided
  if (role && role.trim().length > 0) {
    score += 10;
  }

  // +10 if JD length > 800 chars
  if (jdLength > 800) {
    score += 10;
  }

  // Cap at 100
  return Math.min(score, 100);
}

export function analyzeJD(
  jdText: string,
  companyName: string,
  role: string
): AnalysisResult {
  const { extractSkills } = require("./skillExtractor");
  const extractedSkills = extractSkills(jdText);

  // If no skills detected, show general fresher stack
  if (extractedSkills.allSkills.length === 0) {
    extractedSkills.categories.coreCS = ["DSA", "OOP"];
    extractedSkills.categories.languages = ["Java/Python"];
    extractedSkills.allSkills = ["DSA", "OOP", "Java/Python"];
    extractedSkills.categoriesPresent = ["coreCS", "languages"];
  }

  const checklist = generateChecklist(extractedSkills);
  const plan = generatePlan(extractedSkills);
  const questions = generateQuestions(extractedSkills);
  const readinessScore = calculateReadinessScore(
    extractedSkills,
    companyName,
    role,
    jdText.length
  );

  // Generate company intel and round mapping
  const companyIntel = inferCompanyIntel(companyName, jdText);
  const roundMapping = generateRoundMapping(companyIntel, extractedSkills.allSkills);

  return {
    extractedSkills,
    checklist,
    plan,
    questions,
    readinessScore,
    companyIntel,
    roundMapping,
  };
}
