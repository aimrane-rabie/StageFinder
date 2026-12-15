import Internship from "../models/Internship.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { serializeInternship } from "../utils/serializeEntities.js";
import { getStudentRecommendations } from "../services/recommendationService.js";

export const getRecommendations = asyncHandler(async (req, res) => {
  const query = req.validatedQuery || {};
  const limit = query.limit || 6;
  const recommendations = await getStudentRecommendations(req.user, limit);

  res.status(200).json({
    success: true,
    data: {
      recommendations: recommendations.map((recommendation) => ({
        ...recommendation,
        internship: serializeInternship(recommendation.internship),
      })),
    },
  });
});
