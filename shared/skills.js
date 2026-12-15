const GROUP_DEFINITIONS = [
  {
    name: "Software Development",
    skills: [
      ["JavaScript", ["JS", "ECMAScript"]],
      ["TypeScript", ["TS"]],
      ["Python", ["Python 3"]],
      ["Java", []],
      ["C", []],
      ["C++", ["CPP"]],
      ["C#", ["C Sharp", "CSharp"]],
      ["Go", ["Golang"]],
      ["Rust", []],
      ["Ruby", []],
      ["PHP", []],
      ["Swift", []],
      ["Kotlin", []],
      ["Scala", []],
      ["R", []],
      ["Dart", []],
      ["Elixir", []],
      ["Perl", []],
      ["MATLAB", []],
      ["Bash", ["Shell", "Shell Scripting"]],
      ["PowerShell", []],
      ["SQL", []],
      ["HTML", ["HTML5"]],
      ["CSS", ["CSS3"]],
      ["Sass", ["SCSS"]],
      ["Tailwind CSS", ["Tailwind"]],
      ["Bootstrap", []],
      ["React", ["React.js", "ReactJS"]],
      ["Vue.js", ["Vue", "VueJS"]],
      ["Angular", ["Angular.js"]],
      ["Svelte", []],
      ["Next.js", ["NextJS"]],
      ["Nuxt.js", ["Nuxt", "NuxtJS"]],
      ["Node.js", ["Node", "NodeJS"]],
      ["Express.js", ["Express", "ExpressJS"]],
      ["Django", []],
      ["Flask", []],
      ["FastAPI", []],
      ["Spring Boot", ["Spring"]],
      ["Laravel", []],
      ["Ruby on Rails", ["Rails", "RoR"]],
      ["ASP.NET", ["ASP.NET Core", "ASPNet"]],
      ["GraphQL", []],
      ["REST APIs", ["REST API", "RESTful APIs", "REST"]],
      ["WebSockets", ["WebSocket"]],
      ["Microservices", []],
      ["Docker", []],
      ["Kubernetes", ["K8s"]],
      ["AWS", ["Amazon Web Services"]],
      ["Azure", ["Microsoft Azure"]],
      ["Google Cloud Platform", ["GCP", "Google Cloud"]],
      ["Terraform", []],
      ["Ansible", []],
      ["Jenkins", []],
      ["GitHub Actions", ["GH Actions"]],
      ["CI/CD", ["CICD", "Continuous Integration", "Continuous Delivery"]],
      ["Linux", []],
      ["Nginx", []],
      ["Redis", []],
      ["PostgreSQL", ["Postgres"]],
      ["MySQL", []],
      ["MongoDB", ["Mongo"]],
      ["SQLite", []],
      ["Oracle Database", ["Oracle DB", "Oracle"]],
      ["Firebase", []],
      ["Prisma", []],
      ["Sequelize", []],
      ["Mongoose", []],
      ["Jest", []],
      ["Vitest", []],
      ["Cypress", []],
      ["Playwright", []],
      ["Selenium", []],
      ["React Native", []],
      ["Flutter", []],
      ["Electron", []],
      ["Webpack", []],
      ["Vite", []],
      ["Git", ["Version Control"]],
      ["GitHub", []],
      ["GitLab", []],
      ["OAuth", ["OAuth 2.0", "OAuth2"]],
      ["JWT", ["JSON Web Tokens"]],
      ["Web Security", ["Application Security"]],
      ["Accessibility", ["A11y", "Web Accessibility"]],
      ["Responsive Design", []],
      ["Performance Optimization", ["Web Performance"]],
      ["Unit Testing", []],
      ["Integration Testing", []],
      ["Debugging", []],
      ["Algorithms", []],
      ["Data Structures", []],
      ["Object-Oriented Programming", ["OOP"]],
      ["Functional Programming", []],
      ["Design Patterns", []],
      ["Test-Driven Development", ["TDD"]],
      ["API Design", []],
      ["Serverless Architecture", ["Serverless"]],
      ["Software Architecture", []],
    ],
  },
  {
    name: "Data & AI",
    skills: [
      ["Data Analysis", []],
      ["Data Science", []],
      ["Data Engineering", []],
      ["Data Visualization", []],
      ["Machine Learning", ["ML"]],
      ["Deep Learning", []],
      ["Artificial Intelligence", ["AI"]],
      ["Natural Language Processing", ["NLP"]],
      ["Computer Vision", []],
      ["Generative AI", ["GenAI", "Generative Artificial Intelligence"]],
      ["Large Language Models", ["LLM", "LLMs"]],
      ["Prompt Engineering", []],
      ["TensorFlow", []],
      ["PyTorch", []],
      ["scikit-learn", ["Scikit Learn", "Sklearn"]],
      ["Pandas", []],
      ["NumPy", []],
      ["Jupyter", ["Jupyter Notebook"]],
      ["Apache Spark", ["Spark", "PySpark"]],
      ["Hadoop", []],
      ["Apache Kafka", ["Kafka"]],
      ["Apache Airflow", ["Airflow"]],
      ["dbt", []],
      ["Snowflake", []],
      ["BigQuery", []],
      ["Tableau", []],
      ["Power BI", ["PowerBI"]],
      ["Looker", []],
      ["Microsoft Excel", ["Excel", "MS Excel"]],
      ["Statistics", []],
      ["A/B Testing", ["AB Testing"]],
      ["ETL", ["ETL Pipelines"]],
      ["Data Modeling", []],
      ["Data Warehousing", []],
      ["Business Intelligence", ["BI"]],
      ["MLOps", []],
      ["Recommendation Systems", []],
      ["Time Series Analysis", []],
      ["Anomaly Detection", []],
      ["Reinforcement Learning", []],
      ["Neural Networks", []],
      ["Feature Engineering", []],
      ["Model Evaluation", []],
    ],
  },
  {
    name: "Design & UX",
    skills: [
      ["UI Design", ["UI"]],
      ["UX Design", ["UX"]],
      ["User Research", []],
      ["Wireframing", []],
      ["Prototyping", []],
      ["Figma", []],
      ["Adobe XD", ["XD"]],
      ["Sketch", []],
      ["Adobe Photoshop", ["Photoshop"]],
      ["Adobe Illustrator", ["Illustrator"]],
      ["Adobe InDesign", ["InDesign"]],
      ["Adobe After Effects", ["After Effects"]],
      ["Adobe Premiere Pro", ["Premiere Pro", "Premiere"]],
      ["Canva", []],
      ["Graphic Design", []],
      ["Visual Design", []],
      ["Interaction Design", []],
      ["Information Architecture", []],
      ["Usability Testing", []],
      ["Design Systems", []],
      ["Brand Identity", []],
      ["Logo Design", []],
      ["Typography", []],
      ["Color Theory", []],
      ["Motion Design", []],
      ["3D Modeling", []],
      ["Blender", []],
      ["AutoCAD", []],
      ["Video Editing", []],
      ["Photography", []],
      ["Illustration", []],
      ["Creative Direction", []],
      ["Packaging Design", []],
    ],
  },
  {
    name: "Product & Project Management",
    skills: [
      ["Product Management", ["Product Manager"]],
      ["Product Strategy", []],
      ["Product Roadmapping", ["Roadmapping"]],
      ["User Stories", []],
      ["Backlog Refinement", ["Backlog Grooming"]],
      ["Requirements Gathering", []],
      ["Stakeholder Management", []],
      ["Project Management", ["Project Manager"]],
      ["Program Management", []],
      ["Portfolio Management", []],
      ["Risk Management", []],
      ["Change Management", []],
      ["Resource Planning", []],
      ["Budget Management", []],
      ["Vendor Management", []],
      ["Jira", []],
      ["Confluence", []],
      ["Trello", []],
      ["Asana", []],
      ["Notion", []],
      ["Monday.com", ["Monday"]],
      ["OKRs", []],
      ["KPIs", []],
      ["Lean Startup", []],
      ["Design Thinking", []],
      ["Six Sigma", []],
      ["Scrum", []],
      ["Scrum Master", []],
      ["PMP", []],
      ["PRINCE2", []],
      ["Team Leadership", []],
      ["Cross-Functional Collaboration", ["Cross-Functional Teamwork"]],
      ["Conflict Resolution", []],
      ["Decision Making", []],
      ["Time Management", []],
      ["Prioritization", []],
      ["Negotiation", []],
    ],
  },
  {
    name: "Marketing & Sales",
    skills: [
      ["Digital Marketing", []],
      ["Content Marketing", []],
      ["Social Media Marketing", ["SMM"]],
      ["Email Marketing", []],
      ["SEO", ["Search Engine Optimization"]],
      ["SEM", ["Search Engine Marketing"]],
      ["Google Ads", ["AdWords"]],
      ["Google Analytics", ["GA4"]],
      ["Meta Ads", ["Facebook Ads"]],
      ["Copywriting", []],
      ["Content Strategy", []],
      ["Brand Marketing", []],
      ["Market Research", []],
      ["Marketing Analytics", []],
      ["Community Management", []],
      ["Influencer Marketing", []],
      ["Affiliate Marketing", []],
      ["Public Relations", ["PR"]],
      ["Sales", []],
      ["B2B Sales", ["B2B"]],
      ["B2C Sales", ["B2C"]],
      ["Lead Generation", []],
      ["CRM", ["Customer Relationship Management"]],
      ["Salesforce", []],
      ["HubSpot", []],
      ["Cold Calling", []],
      ["Account Management", []],
      ["Customer Success", []],
      ["Business Development", []],
      ["E-commerce", ["Ecommerce"]],
      ["Shopify", []],
      ["Conversion Rate Optimization", ["CRO"]],
      ["Growth Marketing", []],
      ["Event Marketing", []],
    ],
  },
  {
    name: "Business & Finance",
    skills: [
      ["Accounting", []],
      ["Financial Analysis", []],
      ["Financial Modeling", []],
      ["Corporate Finance", []],
      ["Investment Analysis", []],
      ["Risk Analysis", []],
      ["Auditing", []],
      ["Taxation", []],
      ["Bookkeeping", []],
      ["QuickBooks", []],
      ["SAP", []],
      ["Financial Reporting", []],
      ["Budgeting", []],
      ["Forecasting", []],
      ["Economics", []],
      ["Business Analysis", ["Business Analyst"]],
      ["Business Strategy", []],
      ["Operations Management", []],
      ["Supply Chain Management", []],
      ["Procurement", []],
      ["Inventory Management", []],
      ["Logistics", []],
      ["Human Resources", ["HR"]],
      ["Recruitment", []],
      ["Talent Acquisition", []],
      ["Employee Relations", []],
      ["Payroll", []],
      ["Training and Development", ["L&D"]],
      ["Compensation and Benefits", ["Compensation & Benefits"]],
      ["Legal Compliance", []],
      ["Contract Management", []],
      ["Entrepreneurship", []],
      ["Business Planning", []],
      ["Customer Service", []],
      ["Office Administration", []],
    ],
  },
  {
    name: "Engineering & Technical",
    skills: [
      ["Mechanical Engineering", []],
      ["Electrical Engineering", []],
      ["Civil Engineering", []],
      ["Industrial Engineering", []],
      ["Chemical Engineering", []],
      ["Aerospace Engineering", []],
      ["Robotics", []],
      ["Embedded Systems", []],
      ["Internet of Things", ["IoT"]],
      ["PLC Programming", ["PLC"]],
      ["CAD", ["Computer-Aided Design"]],
      ["SolidWorks", []],
      ["CATIA", []],
      ["3D Printing", ["Additive Manufacturing"]],
      ["Manufacturing", []],
      ["Quality Assurance", ["QA"]],
      ["Quality Control", ["QC"]],
      ["Lean Manufacturing", []],
      ["Energy Systems", []],
      ["Renewable Energy", []],
      ["Automotive Engineering", []],
      ["Telecommunications", []],
      ["Networking", []],
      ["Cybersecurity", ["Cyber Security"]],
      ["Information Security", ["InfoSec"]],
      ["Penetration Testing", ["Pentesting", "Pen Testing"]],
      ["Network Security", []],
      ["Cloud Security", []],
      ["Incident Response", []],
      ["Digital Forensics", []],
      ["Cryptography", []],
      ["IT Support", []],
      ["System Administration", ["SysAdmin"]],
      ["Database Administration", ["DBA"]],
      ["DevOps", []],
      ["Site Reliability Engineering", ["SRE"]],
      ["Virtualization", []],
      ["VMware", []],
      ["Cisco Networking", ["Cisco"]],
      ["TCP/IP", ["TCPIP"]],
      ["Wireshark", []],
      ["Firewalls", ["Firewall"]],
    ],
  },
  {
    name: "Languages",
    skills: [
      ["Arabic", []],
      ["English", []],
      ["French", []],
      ["Spanish", []],
      ["German", []],
      ["Italian", []],
      ["Portuguese", []],
      ["Mandarin Chinese", ["Mandarin", "Chinese"]],
      ["Japanese", []],
      ["Korean", []],
      ["Russian", []],
      ["Turkish", []],
      ["Dutch", []],
      ["Hindi", []],
      ["Amazigh", ["Berber"]],
      ["Translation", []],
      ["Interpretation", []],
      ["Technical Writing", []],
    ],
  },
  {
    name: "Soft Skills",
    skills: [
      ["Communication", ["Communication Skills"]],
      ["Teamwork", ["Team Work"]],
      ["Problem Solving", ["Problem-Solving"]],
      ["Critical Thinking", []],
      ["Creativity", []],
      ["Adaptability", []],
      ["Leadership", []],
      ["Mentoring", []],
      ["Coaching", []],
      ["Emotional Intelligence", ["EQ"]],
      ["Active Listening", []],
      ["Collaboration", []],
      ["Attention to Detail", []],
      ["Analytical Skills", []],
      ["Organizational Skills", []],
      ["Interpersonal Skills", []],
      ["Work Ethic", []],
      ["Stress Management", []],
      ["Public Speaking", []],
      ["Presentation Skills", ["Presentations"]],
    ],
  },
];

const normalizeKey = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();

const compactKey = (value) => normalizeKey(value).replace(/\s+/g, "");

export const SKILL_GROUPS = GROUP_DEFINITIONS.map((group) => ({
  name: group.name,
  skills: group.skills.map(([name]) => name),
}));

export const SKILLS = SKILL_GROUPS.flatMap((group) =>
  group.skills.map((name) => ({ name, category: group.name })),
);

const aliasMap = new Map();

GROUP_DEFINITIONS.forEach((group) => {
  group.skills.forEach(([name, aliases]) => {
    aliasMap.set(name, aliases || []);
  });
});

const lookup = new Map();

const addLookup = (value, canonical) => {
  [normalizeKey(value), compactKey(value)].forEach((key) => {
    if (key && !lookup.has(key)) {
      lookup.set(key, canonical);
    }
  });
};

SKILLS.forEach((skill) => addLookup(skill.name, skill.name));
SKILLS.forEach((skill) => {
  (aliasMap.get(skill.name) || []).forEach((alias) => addLookup(alias, skill.name));
});

const searchIndex = SKILLS.map((skill, order) => ({
  ...skill,
  order,
  nameLower: skill.name.toLowerCase(),
  nameKey: normalizeKey(skill.name),
  nameCompact: compactKey(skill.name),
  aliases: (aliasMap.get(skill.name) || []).map((alias) => ({
    lower: alias.toLowerCase(),
    key: normalizeKey(alias),
    compact: compactKey(alias),
  })),
}));

const POPULAR_SKILLS = [
  "JavaScript",
  "React",
  "Node.js",
  "Python",
  "SQL",
  "Git",
  "Docker",
  "Data Analysis",
  "Project Management",
  "Communication",
  "Figma",
  "Digital Marketing",
];

export const SKILL_COUNT = SKILLS.length;

export const canonicalSkill = (value) => {
  if (!value) {
    return null;
  }

  return lookup.get(normalizeKey(value)) || lookup.get(compactKey(value)) || null;
};

export const canonicalizeSkills = (values = []) => [
  ...new Set(values.map(canonicalSkill).filter(Boolean)),
];

const scoreMatch = (candidate, queryLower, queryKey, queryCompact) => {
  if (candidate.nameLower === queryLower || candidate.nameKey === queryKey) {
    return 500;
  }

  if (candidate.nameLower.startsWith(queryLower) || candidate.nameCompact.startsWith(queryCompact)) {
    return 430 - candidate.name.length;
  }

  if (
    candidate.nameKey.split(" ").some((word) => word.startsWith(queryKey)) ||
    candidate.nameLower.split(/[\s-]+/).some((word) => word.startsWith(queryLower))
  ) {
    return 340 - candidate.name.length / 10;
  }

  const allowContains = queryLower.length >= 4;

  if (
    allowContains &&
    (candidate.nameLower.includes(queryLower) || candidate.nameCompact.includes(queryCompact))
  ) {
    return 240 - candidate.name.length / 10;
  }

  let aliasScore = 0;

  candidate.aliases.forEach((alias) => {
    if (alias.lower === queryLower || alias.key === queryKey) {
      aliasScore = Math.max(aliasScore, 480);
    } else if (alias.lower.startsWith(queryLower) || alias.compact.startsWith(queryCompact)) {
      aliasScore = Math.max(aliasScore, 390 - alias.lower.length);
    } else if (
      allowContains &&
      (alias.lower.includes(queryLower) || alias.compact.includes(queryCompact))
    ) {
      aliasScore = Math.max(aliasScore, 210 - alias.lower.length);
    }
  });

  return aliasScore;
};

export const searchSkills = (query, limit = 8) => {
  const trimmed = String(query || "").trim();

  if (!trimmed) {
    return POPULAR_SKILLS.map((name) => SKILLS.find((skill) => skill.name === name)).filter(Boolean);
  }

  const queryLower = trimmed.toLowerCase();
  const queryKey = normalizeKey(trimmed);
  const queryCompact = compactKey(trimmed);

  return searchIndex
    .map((skill) => ({ skill, score: scoreMatch(skill, queryLower, queryKey, queryCompact) }))
    .filter((entry) => entry.score > 0)
    .sort((first, second) => second.score - first.score || first.skill.order - second.skill.order)
    .slice(0, limit)
    .map((entry) => ({
      name: entry.skill.name,
      category: entry.skill.category,
    }));
};
