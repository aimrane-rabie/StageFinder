import { getNextStatuses } from "../services/applicationService.js";
import { serializePublicUser } from "./serializeUser.js";
import { serializeResume } from "./serializeResume.js";

const isPopulated = (value, field) =>
  Boolean(value && typeof value === "object" && value[field] !== undefined);

export const serializeInternship = (internship) => {
  if (!internship) {
    return null;
  }

  const companyPopulated = isPopulated(internship.companyId, "name");
  const company = companyPopulated
    ? {
        id: internship.companyId._id.toString(),
        name: internship.companyId.name,
        companyName: internship.companyId.companyName || internship.companyId.name,
        description: internship.companyId.description || "",
        city: internship.companyId.city || "",
      }
    : null;

  return {
    id: internship._id.toString(),
    title: internship.title,
    description: internship.description,
    city: internship.city,
    duration: internship.duration,
    requiredSkills: internship.requiredSkills || [],
    status: internship.status,
    companyId: companyPopulated
      ? internship.companyId._id.toString()
      : internship.companyId?.toString() || null,
    company,
    applicationCount: internship.applicationCount ?? undefined,
    createdAt: internship.createdAt,
    updatedAt: internship.updatedAt,
  };
};

export const serializeApplication = (application) => {
  if (!application) {
    return null;
  }

  const studentPopulated = isPopulated(application.studentId, "name");
  const internshipPopulated = isPopulated(application.internshipId, "title");

  return {
    id: application._id.toString(),
    status: application.status,
    score: application.score,
    matchedSkills: application.matchedSkills || [],
    missingSkills: application.missingSkills || [],
    cityMatch: Boolean(application.cityMatch),
    coverLetter: application.coverLetter || "",
    resume: serializeResume(application.resumeSnapshot),
    hasResume: Boolean(application.resumeSnapshot?.key),
    statusHistory: (application.statusHistory || []).map((entry) => ({
      status: entry.status,
      changedAt: entry.changedAt,
    })),
    allowedNextStatuses: getNextStatuses(application.status),
    student: studentPopulated
      ? {
          id: application.studentId._id.toString(),
          name: application.studentId.name,
          email: application.studentId.email,
          skills: application.studentId.skills || [],
          education: application.studentId.education || "",
          cv: application.studentId.cv || "",
          city: application.studentId.city || "",
        }
      : null,
    studentId: studentPopulated
      ? application.studentId._id.toString()
      : application.studentId?.toString() || null,
    internship: internshipPopulated ? serializeInternship(application.internshipId) : null,
    internshipId: internshipPopulated
      ? application.internshipId._id.toString()
      : application.internshipId?.toString() || null,
    createdAt: application.createdAt,
    updatedAt: application.updatedAt,
  };
};

export const serializeMessage = (message) => {
  const senderPopulated = isPopulated(message.senderId, "name");

  return {
    id: message._id.toString(),
    conversationId: message.conversationId?.toString?.() || message.conversationId,
    sender: senderPopulated
      ? {
          ...serializePublicUser(message.senderId),
          id: message.senderId._id.toString(),
        }
      : null,
    senderId: senderPopulated
      ? message.senderId._id.toString()
      : message.senderId?.toString() || null,
    receiverId: message.receiverId?.toString?.() || message.receiverId,
    content: message.content,
    isRead: message.isRead,
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,
  };
};
