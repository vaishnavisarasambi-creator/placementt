export type CompanySize = "startup" | "midsize" | "enterprise";

export interface CompanyIntel {
  name: string;
  industry: string;
  size: CompanySize;
  sizeLabel: string;
  hiringFocus: string[];
  typicalRounds: number;
}

export interface RoundMapping {
  round: number;
  title: string;
  description: string;
  whyItMatters: string;
  focusAreas: string[];
}

// Known enterprise companies
const ENTERPRISE_COMPANIES = [
  "amazon", "microsoft", "google", "apple", "meta", "facebook",
  "ibm", "oracle", "sap", "salesforce", "adobe", "intel",
  "infosys", "tcs", "wipro", "cognizant", "hcl", "tech mahindra",
  "accenture", "deloitte", "ey", "kpmg", "pwc",
  "jpmorgan", "goldman sachs", "morgan stanley", "bank of america",
  "wells fargo", "citi", "barclays", "deutsche bank",
  "capgemini", "cgi", "epam", "globant", "virtusa",
  "qualcomm", "broadcom", "cisco", "juniper", "vmware",
  "dell", "hp", "lenovo", "samsung", "lg",
  "toyota", "ford", "gm", "bmw", "mercedes",
  "walmart", "target", "costco", "home depot",
  "fedex", "ups", "dhl",
  "at&t", "verizon", "comcast", "charter",
  "exxon", "shell", "bp", "chevron",
  "pfizer", "johnson", "merck", "novartis",
  "unitedhealth", "anthem", "cigna", "aetna",
  "comcast", "disney", "netflix", "warner",
];

// Known mid-size companies (or keywords suggesting mid-size)
const MIDSIZE_INDICATORS = [
  "mid-size", "midsize", "medium", "growing", "scale-up",
  "200 employees", "500 employees", "1000 employees",
  "series b", "series c", "expanding rapidly",
];

// Startup indicators
const STARTUP_INDICATORS = [
  "startup", "early stage", "seed", "series a",
  "founding team", "first hire", "small team",
  "fast paced", "wear many hats", "equity",
];

export function inferCompanyIntel(companyName: string, jdText: string): CompanyIntel | null {
  if (!companyName || companyName.trim().length === 0) {
    return null;
  }

  const name = companyName.trim();
  const nameLower = name.toLowerCase();
  const jdLower = jdText.toLowerCase();

  // Determine size
  let size: CompanySize = "startup";
  let sizeLabel = "Startup (<200)";

  // Check if known enterprise
  const isKnownEnterprise = ENTERPRISE_COMPANIES.some(
    (corp) => nameLower.includes(corp) || corp.includes(nameLower)
  );

  if (isKnownEnterprise) {
    size = "enterprise";
    sizeLabel = "Enterprise (2000+)";
  } else if (MIDSIZE_INDICATORS.some((ind) => jdLower.includes(ind))) {
    size = "midsize";
    sizeLabel = "Mid-size (200–2000)";
  } else if (STARTUP_INDICATORS.some((ind) => jdLower.includes(ind))) {
    size = "startup";
    sizeLabel = "Startup (<200)";
  } else if (nameLower.includes("inc") || nameLower.includes("corp") || nameLower.includes("ltd")) {
    // Default to enterprise for incorporated companies without other indicators
    size = "enterprise";
    sizeLabel = "Enterprise (2000+)";
  }

  // Infer industry
  let industry = "Technology Services";
  const industryKeywords: Record<string, string[]> = {
    "Finance & Banking": ["bank", "finance", "fintech", "investment", "trading", "payment", "insurance"],
    "Healthcare & Pharma": ["health", "medical", "pharma", "biotech", "clinical", "patient"],
    "E-commerce & Retail": ["e-commerce", "retail", "shopping", "marketplace", "consumer"],
    "Consulting & Services": ["consulting", "services", "outsourcing", "staffing"],
    "Manufacturing": ["manufacturing", "automotive", "aerospace", "industrial"],
    "Telecommunications": ["telecom", "network", "isp", "communication"],
    "Energy": ["energy", "oil", "gas", "renewable", "solar", "wind"],
    "Media & Entertainment": ["media", "entertainment", "gaming", "streaming", "content"],
  };

  for (const [ind, keywords] of Object.entries(industryKeywords)) {
    if (keywords.some((kw) => jdLower.includes(kw) || nameLower.includes(kw))) {
      industry = ind;
      break;
    }
  }

  // Hiring focus based on size
  const hiringFocus: string[] = [];
  if (size === "enterprise") {
    hiringFocus.push(
      "Structured DSA fundamentals",
      "Core computer science concepts",
      "Standardized interview process",
      "Scalable system design"
    );
  } else if (size === "midsize") {
    hiringFocus.push(
      "Balanced DSA and practical skills",
      "Growth mindset and adaptability",
      "Cross-functional collaboration",
      "Product-oriented thinking"
    );
  } else {
    hiringFocus.push(
      "Practical problem solving",
      "Deep stack knowledge",
      "Ownership and initiative",
      "Fast learning ability"
    );
  }

  return {
    name,
    industry,
    size,
    sizeLabel,
    hiringFocus,
    typicalRounds: size === "enterprise" ? 4 : size === "midsize" ? 3 : 2,
  };
}

export function generateRoundMapping(
  companyIntel: CompanyIntel | null,
  detectedSkills: string[]
): RoundMapping[] {
  const hasSkill = (skill: string) =>
    detectedSkills.some((s) => s.toLowerCase().includes(skill.toLowerCase()));

  const size = companyIntel?.size || "startup";

  if (size === "enterprise") {
    const rounds: RoundMapping[] = [
      {
        round: 1,
        title: "Online Assessment",
        description: "Aptitude, logical reasoning, and basic coding questions",
        whyItMatters: "Filters candidates at scale before investing interviewer time",
        focusAreas: ["Aptitude", "Basic DSA", "Logical puzzles"],
      },
      {
        round: 2,
        title: "Technical Interview - I",
        description: "Deep dive into DSA and core CS fundamentals",
        whyItMatters: "Enterprise roles require strong theoretical foundations for maintaining large codebases",
        focusAreas: ["Data Structures", "Algorithms", "Complexity Analysis"],
      },
    ];

    if (hasSkill("OOP") || hasSkill("DBMS") || hasSkill("OS")) {
      rounds[1].focusAreas.push("Core CS (OOP, DBMS, OS)");
    }

    rounds.push({
      round: 3,
      title: "Technical Interview - II",
      description: "Projects, system design, and stack-specific questions",
      whyItMatters: "Validates practical application of skills and cultural fit",
      focusAreas: ["Project deep dive", "System Design basics"],
    });

    if (hasSkill("React") || hasSkill("Node") || hasSkill("Java")) {
      rounds[2].focusAreas.push("Framework-specific questions");
    }
    if (hasSkill("SQL") || hasSkill("MongoDB")) {
      rounds[2].focusAreas.push("Database design");
    }
    if (hasSkill("AWS") || hasSkill("Docker")) {
      rounds[2].focusAreas.push("Cloud/DevOps basics");
    }

    rounds.push({
      round: 4,
      title: "Managerial / HR Round",
      description: "Behavioral questions, culture fit, and compensation discussion",
      whyItMatters: "Ensures alignment with company values and long-term retention",
      focusAreas: ["Behavioral (STAR method)", "Career goals", "Company knowledge"],
    });

    return rounds;
  }

  if (size === "midsize") {
    return [
      {
        round: 1,
        title: "Technical Screening",
        description: "Coding test + practical problem solving",
        whyItMatters: "Quickly identifies candidates who can contribute immediately",
        focusAreas: ["Coding problems", "Practical scenarios"],
      },
      {
        round: 2,
        title: "Technical + System Design",
        description: "DSA, projects, and architectural discussion",
        whyItMatters: "Mid-size companies need engineers who can grow with the product",
        focusAreas: [
          "Moderate DSA",
          "Project discussion",
          "System design (basic)",
        ],
      },
      {
        round: 3,
        title: "Culture & Fit",
        description: "Behavioral, values alignment, and team dynamics",
        whyItMatters: "Cultural fit is critical in smaller, tight-knit teams",
        focusAreas: ["Team collaboration", "Growth mindset", "Company mission"],
      },
    ];
  }

  // Startup
  return [
    {
      round: 1,
      title: "Practical Coding",
      description: "Real-world problem solving and code review",
      whyItMatters: "Startups need people who can ship quality code immediately",
      focusAreas: ["Live coding", "Code review", "Debugging"],
    },
    {
      round: 2,
      title: "System & Culture",
      description: "Architecture discussion and culture fit",
      whyItMatters: "Early employees shape the engineering culture and architecture",
      focusAreas: ["Architecture opinions", "Ownership mindset", "Adaptability"],
    },
  ];
}
