import Application from "../models/Application.js";
import Internship from "../models/Internship.js";
import { rankInternships } from "./matchingService.js";

const COMPANY_FIELDS = "name companyName description city";

export const getStudentRecommendations = async (student, limit = 6) => {
  const appliedInternshipIds = await Application.find({ studentId: student._id }).distinct(
    "internshipId",
  );

  const internships = await Internship.find({
    status: "open",
    _id: { $nin: appliedInternshipIds },
  })
    .populate("companyId", COMPANY_FIELDS)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return rankInternships(student, internships, limit).map(({ internship, match }) => ({
    internship,
    matchPercentage: match.percentage,
    matchedSkills: match.matchedSkills,
    missingSkills: match.missingSkills,
    cityMatch: match.cityMatch,
    breakdown: match.breakdown,
    reasons: match.reasons,
  }));
};
