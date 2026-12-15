import Application from "../models/Application.js";
import Internship from "../models/Internship.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildPagination, parsePagination } from "../utils/query.js";
import { serializeApplication, serializeInternship } from "../utils/serializeEntities.js";
import { calculateMatch } from "../services/matchingService.js";
import { canTransition, countApplicationsByStatus, getNextStatuses } from "../services/applicationService.js";
import { sendResume } from "../services/resumeService.js";

const STUDENT_FIELDS = "name email skills education cv city";
const COMPANY_FIELDS = "name companyName description city";

const applicationPopulate = [
  { path: "studentId", select: STUDENT_FIELDS },
  {
    path: "internshipId",
    populate: { path: "companyId", select: COMPANY_FIELDS },
  },
];

const resolveSort = (sort) => {
  if (sort === "oldest") {
    return { createdAt: 1 };
  }

  if (sort === "score") {
    return { score: -1, createdAt: -1 };
  }

  return { createdAt: -1 };
};

const findApplicationWithDetails = (applicationId) =>
  Application.findById(applicationId).populate(applicationPopulate);

export const createApplication = asyncHandler(async (req, res) => {
  const { internshipId, coverLetter } = req.body;
  const internship = await Internship.findById(internshipId);

  if (!internship) {
    throw new AppError("Internship not found", 404);
  }

  if (internship.status !== "open") {
    throw new AppError("This internship is no longer accepting applications", 400);
  }

  const existingApplication = await Application.findOne({
    studentId: req.user._id,
    internshipId: internship._id,
  }).select("_id");

  if (existingApplication) {
    throw new AppError("You have already applied to this internship", 409);
  }

  const hasSummary = Boolean(req.user.cv && req.user.cv.trim());

  if (!req.user.resume && !hasSummary) {
    throw new AppError(
      "Upload a resume or add a CV summary before applying",
      400,
      [{ field: "resume", message: "A resume file or CV summary is required" }],
    );
  }

  const resumeSnapshot = req.user.resume
    ? {
        key: req.user.resume.key,
        originalName: req.user.resume.originalName,
        mimeType: req.user.resume.mimeType,
        size: req.user.resume.size,
        uploadedAt: req.user.resume.uploadedAt,
      }
    : null;

  const match = calculateMatch(req.user, internship);
  const application = await Application.create({
    studentId: req.user._id,
    internshipId: internship._id,
    score: match.percentage,
    matchedSkills: match.matchedSkills,
    missingSkills: match.missingSkills,
    cityMatch: match.cityMatch,
    coverLetter,
    resumeSnapshot,
    status: "sent",
    statusHistory: [
      {
        status: "sent",
        changedBy: req.user._id,
        changedAt: new Date(),
      },
    ],
  });

  const populated = await findApplicationWithDetails(application._id);

  res.status(201).json({
    success: true,
    message: "Application submitted successfully",
    data: {
      application: serializeApplication(populated),
    },
  });
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const query = req.validatedQuery || {};
  const { page, limit, skip } = parsePagination(query);
  const filter = { studentId: req.user._id };

  if (query.status) {
    filter.status = query.status;
  }

  const [applications, total, statusCounts] = await Promise.all([
    Application.find(filter)
      .populate(applicationPopulate)
      .sort(resolveSort(query.sort))
      .skip(skip)
      .limit(limit),
    Application.countDocuments(filter),
    countApplicationsByStatus({ studentId: req.user._id }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      applications: applications.map(serializeApplication),
      pagination: buildPagination(page, limit, total),
      statusCounts,
    },
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await findApplicationWithDetails(req.params.id);

  if (!application) {
    throw new AppError("Application not found", 404);
  }

  const isStudentOwner = application.studentId._id.toString() === req.user._id.toString();
  const isCompanyOwner =
    application.internshipId &&
    application.internshipId.companyId &&
    application.internshipId.companyId._id.toString() === req.user._id.toString();

  if (!isStudentOwner && !isCompanyOwner) {
    throw new AppError("You do not have access to this application", 403);
  }

  res.status(200).json({
    success: true,
    data: {
      application: serializeApplication(application),
    },
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate({
    path: "internshipId",
    select: "title companyId",
  });

  if (!application) {
    throw new AppError("Application not found", 404);
  }

  if (!application.internshipId) {
    throw new AppError("Internship not found", 404);
  }

  if (application.internshipId.companyId.toString() !== req.user._id.toString()) {
    throw new AppError("You can only manage applications to your own internships", 403);
  }

  const { status } = req.body;

  if (application.status === status) {
    throw new AppError("Application already has this status", 400);
  }

  if (!canTransition(application.status, status)) {
    throw new AppError(
      `Cannot change status from ${application.status} to ${status}. Allowed: ${getNextStatuses(application.status).join(", ") || "none"}`,
      400,
    );
  }

  application.status = status;
  application.statusHistory.push({
    status,
    changedBy: req.user._id,
    changedAt: new Date(),
  });
  await application.save();

  const populated = await findApplicationWithDetails(application._id);

  res.status(200).json({
    success: true,
    message: "Application status updated successfully",
    data: {
      application: serializeApplication(populated),
    },
  });
});

export const getInternshipApplications = asyncHandler(async (req, res) => {
  const internship = await Internship.findById(req.params.internshipId);

  if (!internship) {
    throw new AppError("Internship not found", 404);
  }

  if (internship.companyId.toString() !== req.user._id.toString()) {
    throw new AppError("You can only view applications to your own internships", 403);
  }

  const query = req.validatedQuery || {};
  const { page, limit, skip } = parsePagination(query);
  const filter = { internshipId: internship._id };

  if (query.status) {
    filter.status = query.status;
  }

  const [applications, total, statusCounts] = await Promise.all([
    Application.find(filter)
      .populate("studentId", STUDENT_FIELDS)
      .sort(resolveSort(query.sort))
      .skip(skip)
      .limit(limit),
    Application.countDocuments(filter),
    countApplicationsByStatus({ internshipId: internship._id }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      internship: serializeInternship(internship),
      applications: applications.map(serializeApplication),
      pagination: buildPagination(page, limit, total),
      statusCounts,
    },
  });
});

export const getCompanyApplications = asyncHandler(async (req, res) => {
  const query = req.validatedQuery || {};
  const { page, limit, skip } = parsePagination(query);
  const internshipIds = await Internship.find({ companyId: req.user._id }).distinct("_id");
  const filter = { internshipId: { $in: internshipIds } };

  if (query.internshipId) {
    const requestedId = query.internshipId.toString();

    if (!internshipIds.some((internshipId) => internshipId.toString() === requestedId)) {
      throw new AppError("You can only view applications to your own internships", 403);
    }

    filter.internshipId = query.internshipId;
  }

  if (query.status) {
    filter.status = query.status;
  }

  const [applications, total, statusCounts] = await Promise.all([
    Application.find(filter)
      .populate(applicationPopulate)
      .sort(resolveSort(query.sort))
      .skip(skip)
      .limit(limit),
    Application.countDocuments(filter),
    countApplicationsByStatus(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      applications: applications.map(serializeApplication),
      pagination: buildPagination(page, limit, total),
      statusCounts,
    },
  });
});

export const getApplicationResume = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate({
    path: "internshipId",
    select: "companyId",
  });

  if (!application) {
    throw new AppError("Application not found", 404);
  }

  const isStudentOwner =
    application.studentId.toString() === req.user._id.toString();
  const isCompanyOwner =
    application.internshipId?.companyId?.toString() === req.user._id.toString();

  if (!isStudentOwner && !isCompanyOwner) {
    throw new AppError("You do not have access to this application", 403);
  }

  if (!application.resumeSnapshot?.key) {
    throw new AppError("No resume attached to this application", 404);
  }

  await sendResume(res, application.resumeSnapshot);
});
