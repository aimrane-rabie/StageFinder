import { normalizeSkill } from "../utils/query.js";

const SKILL_WEIGHT = 70;
const CITY_WEIGHT = 20;
const AVAILABILITY_WEIGHT = 10;

export const calculateMatch = (student, internship) => {
  const studentSkills = new Set((student.skills || []).map(normalizeSkill));
  const requiredSkills = [...new Set((internship.requiredSkills || []).map((skill) => skill.trim()).filter(Boolean))];
  const matchedSkills = requiredSkills.filter((skill) => studentSkills.has(normalizeSkill(skill)));
  const missingSkills = requiredSkills.filter((skill) => !studentSkills.has(normalizeSkill(skill)));
  const skillRatio = requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 0;
  const cityMatch = Boolean(
    student.city &&
      internship.city &&
      normalizeSkill(student.city) === normalizeSkill(internship.city),
  );
  const isAvailable = internship.status === "open";
  const skillPoints = Math.round(skillRatio * SKILL_WEIGHT);
  const cityPoints = cityMatch ? CITY_WEIGHT : 0;
  const availabilityPoints = isAvailable ? AVAILABILITY_WEIGHT : 0;
  const percentage = Math.min(skillPoints + cityPoints + availabilityPoints, 100);

  const reasons = [
    requiredSkills.length > 0
      ? `Matched ${matchedSkills.length} of ${requiredSkills.length} required skills`
      : "No required skills listed",
    cityMatch
      ? `Located in your city (${internship.city})`
      : "Location differs from your city",
    isAvailable ? "Internship is currently open" : "Internship is closed",
  ];

  return {
    percentage,
    matchedSkills,
    missingSkills,
    cityMatch,
    isAvailable,
    breakdown: {
      skills: skillPoints,
      city: cityPoints,
      availability: availabilityPoints,
    },
    reasons,
  };
};

export const rankInternships = (student, internships, limit) =>
  internships
    .map((internship) => ({
      internship,
      match: calculateMatch(student, internship),
    }))
    .sort((first, second) => second.match.percentage - first.match.percentage)
    .slice(0, limit);
