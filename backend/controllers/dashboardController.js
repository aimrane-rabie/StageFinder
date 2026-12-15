import Application from "../models/Application.js";
import Internship from "../models/Internship.js";
import Message from "../models/Message.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { serializeApplication } from "../utils/serializeEntities.js";
import { countApplicationsByStatus } from "../services/applicationService.js";
import { getStudentRecommendations } from "../services/recommendationService.js";

const COMPANY_FIELDS = "name companyName description city";

const calculateProfileCompletion = (user) => {
  let score = 0;

  if (user.name) score += 15;
  if (user.city) score += 10;
  score += Math.min((user.skills || []).length / 3, 1) * 30;
  if (user.education) score += 20;
  if (user.resume || user.cv) score += 25;

  return Math.round(score);
};

const applicationPopulate = [
  { path: "studentId", select: "name email skills education cv city" },
  {
    path: "internshipId",
    populate: { path: "companyId", select: COMPANY_FIELDS },
  },
];

export const getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  const [statusCounts, recentApplications, recommendations, unreadMessages, total] =
    await Promise.all([
      countApplicationsByStatus({ studentId }),
      Application.find({ studentId })
        .populate(applicationPopulate)
        .sort({ updatedAt: -1 })
        .limit(5),
      getStudentRecommendations(req.user, 3),
      Message.countDocuments({ receiverId: studentId, isRead: false }),
      Application.countDocuments({ studentId }),
    ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalApplications: total,
        byStatus: statusCounts,
        unreadMessages,
        profileCompletion: calculateProfileCompletion(req.user),
      },
      recommendations,
      recentApplications: recentApplications.map(serializeApplication),
    },
  });
});

export const getCompanyDashboard = asyncHandler(async (req, res) => {
  const companyId = req.user._id;
  const internshipIds = await Internship.find({ companyId }).distinct("_id");

  const [openInternships, closedInternships, statusCounts, recentApplications, unreadMessages, totalApplications] =
    await Promise.all([
      Internship.countDocuments({ companyId, status: "open" }),
      Internship.countDocuments({ companyId, status: "closed" }),
      countApplicationsByStatus({ internshipId: { $in: internshipIds } }),
      Application.find({ internshipId: { $in: internshipIds } })
        .populate(applicationPopulate)
        .sort({ createdAt: -1 })
        .limit(5),
      Message.countDocuments({ receiverId: companyId, isRead: false }),
      Application.countDocuments({ internshipId: { $in: internshipIds } }),
    ]);

  const applicationGroups = await Application.aggregate([
    { $match: { internshipId: { $in: internshipIds } } },
    { $group: { _id: "$internshipId", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 6 },
  ]);

  const groupedInternships = await Internship.find({
    _id: { $in: applicationGroups.map((group) => group._id) },
  })
    .select("title")
    .lean();

  const titleMap = new Map(
    groupedInternships.map((internship) => [internship._id.toString(), internship.title]),
  );

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalInternships: openInternships + closedInternships,
        openInternships,
        closedInternships,
        totalApplications,
        byStatus: statusCounts,
        unreadMessages,
      },
      applicationsPerInternship: applicationGroups.map((group) => ({
        internshipId: group._id.toString(),
        title: titleMap.get(group._id.toString()) || "Internship",
        count: group.count,
      })),
      recentApplications: recentApplications.map(serializeApplication),
    },
  });
});
