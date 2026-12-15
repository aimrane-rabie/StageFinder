import Internship from "../models/Internship.js";
import Application from "../models/Application.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildPagination, escapeRegex, parsePagination } from "../utils/query.js";
import { serializeInternship } from "../utils/serializeEntities.js";
import { calculateMatch } from "../services/matchingService.js";

const PUBLIC_COMPANY_FIELDS = "name companyName description city";

const resolveSort = (sort) => {
  if (sort === "oldest") {
    return { createdAt: 1 };
  }

  if (sort === "title") {
    return { title: 1 };
  }

  return { createdAt: -1 };
};

const buildSearchFilter = (query, baseFilter) => {
  const filter = { ...baseFilter };

  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  if (query.city) {
    filter.city = new RegExp(`^${escapeRegex(query.city)}$`, "i");
  }

  if (query.duration) {
    filter.duration = new RegExp(escapeRegex(query.duration), "i");
  }

  if (query.skills && query.skills.length > 0) {
    filter.requiredSkills = {
      $all: query.skills.map((skill) => new RegExp(`^${escapeRegex(skill)}$`, "i")),
    };
  }

  return filter;
};

const attachApplicationCounts = async (internships) => {
  if (internships.length === 0) {
    return internships;
  }

  const counts = await Application.aggregate([
    { $match: { internshipId: { $in: internships.map((internship) => internship._id) } } },
    { $group: { _id: "$internshipId", count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((item) => [item._id.toString(), item.count]));

  return internships.map((internship) => ({
    ...internship,
    applicationCount: countMap.get(internship._id.toString()) || 0,
  }));
};

const refreshApplicationScores = async (internship) => {
  const applications = await Application.find({ internshipId: internship._id }).populate(
    "studentId",
    "skills city",
  );

  const operations = applications
    .filter((application) => application.studentId)
    .map((application) => {
      const match = calculateMatch(application.studentId, internship);

      return {
        updateOne: {
          filter: { _id: application._id },
          update: {
            $set: {
              score: match.percentage,
              matchedSkills: match.matchedSkills,
              missingSkills: match.missingSkills,
              cityMatch: match.cityMatch,
            },
          },
        },
      };
    });

  if (operations.length > 0) {
    await Application.bulkWrite(operations);
  }
};

export const createInternship = asyncHandler(async (req, res) => {
  if (!req.user.companyName) {
    throw new AppError("Complete your company profile before publishing an internship", 400);
  }

  const internship = await Internship.create({
    ...req.body,
    companyId: req.user._id,
  });

  const populated = await internship.populate("companyId", PUBLIC_COMPANY_FIELDS);

  res.status(201).json({
    success: true,
    message: "Internship created successfully",
    data: {
      internship: serializeInternship(populated),
    },
  });
});

export const getInternships = asyncHandler(async (req, res) => {
  const query = req.validatedQuery || {};
  const { page, limit, skip } = parsePagination(query);
  const filter = buildSearchFilter(query, { status: "open" });
  const sort = resolveSort(query.sort);

  const [internships, total] = await Promise.all([
    Internship.find(filter)
      .populate("companyId", PUBLIC_COMPANY_FIELDS)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Internship.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      internships: internships.map(serializeInternship),
      pagination: buildPagination(page, limit, total),
    },
  });
});

export const getMyInternships = asyncHandler(async (req, res) => {
  const query = req.validatedQuery || {};
  const { page, limit, skip } = parsePagination(query);
  const baseFilter = { companyId: req.user._id };

  if (query.status && query.status !== "all") {
    baseFilter.status = query.status;
  }

  const filter = buildSearchFilter(query, baseFilter);
  const sort = resolveSort(query.sort);

  const [internships, total, openCount, closedCount] = await Promise.all([
    Internship.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Internship.countDocuments(filter),
    Internship.countDocuments({ companyId: req.user._id, status: "open" }),
    Internship.countDocuments({ companyId: req.user._id, status: "closed" }),
  ]);

  const withCounts = await attachApplicationCounts(internships);
  const [applicationSummary] = await Application.aggregate([
    {
      $lookup: {
        from: "internships",
        localField: "internshipId",
        foreignField: "_id",
        as: "internship",
      },
    },
    { $unwind: "$internship" },
    { $match: { "internship.companyId": req.user._id } },
    { $count: "total" },
  ]);

  res.status(200).json({
    success: true,
    data: {
      internships: withCounts.map(serializeInternship),
      pagination: buildPagination(page, limit, total),
      summary: {
        total: openCount + closedCount,
        open: openCount,
        closed: closedCount,
        applications: applicationSummary?.total || 0,
      },
    },
  });
});

export const getInternshipById = asyncHandler(async (req, res) => {
  const internship = await Internship.findById(req.params.id)
    .populate("companyId", PUBLIC_COMPANY_FIELDS)
    .lean();

  if (!internship) {
    throw new AppError("Internship not found", 404);
  }

  const isOwner =
    req.user && internship.companyId && internship.companyId._id.toString() === req.user._id.toString();

  if (internship.status !== "open" && !isOwner) {
    throw new AppError("Internship not found", 404);
  }

  const responseData = {
    internship: serializeInternship(internship),
    hasApplied: false,
    match: null,
  };

  if (req.user && req.user.role === "student") {
    const application = await Application.findOne({
      studentId: req.user._id,
      internshipId: internship._id,
    }).select("_id");

    responseData.hasApplied = Boolean(application);
    responseData.match = calculateMatch(req.user, internship);
  }

  res.status(200).json({
    success: true,
    data: responseData,
  });
});

export const updateInternship = asyncHandler(async (req, res) => {
  const internship = await Internship.findById(req.params.id);

  if (!internship) {
    throw new AppError("Internship not found", 404);
  }

  if (internship.companyId.toString() !== req.user._id.toString()) {
    throw new AppError("You can only update your own internships", 403);
  }

  const skillsChanged = Boolean(req.body.requiredSkills);
  const cityChanged = Boolean(req.body.city && req.body.city !== internship.city);

  Object.assign(internship, req.body);
  await internship.save();

  if (skillsChanged || cityChanged) {
    await refreshApplicationScores(internship);
  }

  const populated = await internship.populate("companyId", PUBLIC_COMPANY_FIELDS);

  res.status(200).json({
    success: true,
    message: "Internship updated successfully",
    data: {
      internship: serializeInternship(populated),
    },
  });
});

export const deleteInternship = asyncHandler(async (req, res) => {
  const internship = await Internship.findById(req.params.id);

  if (!internship) {
    throw new AppError("Internship not found", 404);
  }

  if (internship.companyId.toString() !== req.user._id.toString()) {
    throw new AppError("You can only delete your own internships", 403);
  }

  await Promise.all([
    Application.deleteMany({ internshipId: internship._id }),
    internship.deleteOne(),
  ]);

  res.status(200).json({
    success: true,
    message: "Internship deleted successfully",
  });
});
