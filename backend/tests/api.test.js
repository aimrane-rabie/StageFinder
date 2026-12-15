import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

dotenv.config({ quiet: true });
process.env.NODE_ENV = "test";
process.env.STORAGE_DRIVER = "local";
const uploadDir = await mkdtemp(path.join(tmpdir(), "stagefinder-resumes-"));
process.env.UPLOAD_DIR = uploadDir;

const { default: createApp } = await import("../app.js");
const { default: connectDB } = await import("../config/db.js");
const { default: User } = await import("../models/User.js");
const { default: Internship } = await import("../models/Internship.js");
const { default: Application } = await import("../models/Application.js");
const { default: Conversation } = await import("../models/Conversation.js");
const { default: Message } = await import("../models/Message.js");

const app = createApp();
const api = request(app);

const state = {
  studentToken: "",
  secondStudentToken: "",
  companyToken: "",
  otherCompanyToken: "",
  studentId: "",
  companyId: "",
  internshipId: "",
  closedInternshipId: "",
  applicationId: "",
  conversationId: "",
};

const resumeA = Buffer.from("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n");
const resumeB = Buffer.concat([resumeA, Buffer.from("% Updated resume content\n")]);

const auth = (token) => ({ Authorization: `Bearer ${token}` });

before(async () => {
  await connectDB(process.env.MONGO_URI, { dbName: "stagefinder_test" });
  await mongoose.connection.dropDatabase();
  await Promise.all([
    User.init(),
    Internship.init(),
    Application.init(),
    Conversation.init(),
    Message.init(),
  ]);
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await rm(uploadDir, { recursive: true, force: true });
});

describe("StageFinder API", () => {
  it("exposes a health endpoint", async () => {
    const response = await api.get("/api/health").expect(200);

    assert.equal(response.body.success, true);
  });

  it("registers a student without exposing the password", async () => {
    const response = await api
      .post("/api/auth/register")
      .send({
        name: "Sara Student",
        email: "sara@example.com",
        password: "Student123",
        role: "student",
        skills: ["reactjs", "js", "NodeJS"],
        education: "Computer Science",
        city: "Rabat",
      })
      .expect(201);

    assert.ok(response.body.data.token);
    assert.equal(response.body.data.user.role, "student");
    assert.equal(response.body.data.user.email, "sara@example.com");
    assert.equal(response.body.data.user.password, undefined);
    assert.equal(response.body.data.user.passwordChangedAt, undefined);
    assert.deepEqual(response.body.data.user.skills, ["React", "JavaScript", "Node.js"]);

    state.studentToken = response.body.data.token;
    state.studentId = response.body.data.user.id;
  });

  it("registers a company without exposing the password", async () => {
    const response = await api
      .post("/api/auth/register")
      .send({
        name: "Omar Manager",
        email: "omar@acme.com",
        password: "Company123",
        role: "company",
        companyName: "Acme Digital",
        description: "Digital product studio",
        city: "Rabat",
      })
      .expect(201);

    assert.equal(response.body.data.user.role, "company");
    assert.equal(response.body.data.user.companyName, "Acme Digital");
    assert.equal(response.body.data.user.password, undefined);

    state.companyToken = response.body.data.token;
    state.companyId = response.body.data.user.id;
  });

  it("registers a second company for ownership tests", async () => {
    const response = await api
      .post("/api/auth/register")
      .send({
        name: "Lina Owner",
        email: "lina@globex.com",
        password: "Company123",
        role: "company",
        companyName: "Globex",
        city: "Casablanca",
      })
      .expect(201);

    state.otherCompanyToken = response.body.data.token;
  });

  it("rejects duplicate emails", async () => {
    const response = await api
      .post("/api/auth/register")
      .send({
        name: "Sara Again",
        email: "sara@example.com",
        password: "Student123",
        role: "student",
      })
      .expect(409);

    assert.match(response.body.message, /already registered/i);
  });

  it("rejects invalid registration payloads", async () => {
    const response = await api
      .post("/api/auth/register")
      .send({
        name: "A",
        email: "not-an-email",
        password: "short",
        role: "admin",
      })
      .expect(400);

    assert.equal(response.body.success, false);
    assert.ok(response.body.errors.length >= 2);
  });

  it("rejects skills outside the standardized catalog", async () => {
    const response = await api
      .post("/api/auth/register")
      .send({
        name: "Skill Tester",
        email: "skills@example.com",
        password: "Student123",
        role: "student",
        city: "Rabat",
        skills: ["React", "Quantum Basket Weaving"],
      })
      .expect(400);

    assert.equal(response.body.errors[0].field, "skills.1");
    assert.match(response.body.errors[0].message, /Unknown skill/i);
  });

  it("requires a company name for company accounts", async () => {
    const response = await api
      .post("/api/auth/register")
      .send({
        name: "No Company",
        email: "missing@company.com",
        password: "Company123",
        role: "company",
      })
      .expect(400);

    assert.equal(response.body.errors[0].field, "companyName");
  });

  it("logs in with valid credentials", async () => {
    const response = await api
      .post("/api/auth/login")
      .send({ email: "sara@example.com", password: "Student123" })
      .expect(200);

    assert.ok(response.body.data.token);
    assert.equal(response.body.data.user.password, undefined);

    state.studentToken = response.body.data.token;
  });

  it("rejects invalid credentials", async () => {
    await api
      .post("/api/auth/login")
      .send({ email: "sara@example.com", password: "Wrong1234" })
      .expect(401);
  });

  it("returns the current authenticated user", async () => {
    const response = await api.get("/api/auth/me").set(auth(state.studentToken)).expect(200);

    assert.equal(response.body.data.user.id, state.studentId);
    assert.deepEqual(response.body.data.user.skills, ["React", "JavaScript", "Node.js"]);
  });

  it("rejects protected routes without a token", async () => {
    await api.get("/api/auth/me").expect(401);
  });

  it("rejects protected routes with an invalid token", async () => {
    await api.get("/api/auth/me").set(auth("invalid.token.value")).expect(401);
  });

  it("updates the student profile", async () => {
    const response = await api
      .patch("/api/auth/profile")
      .set(auth(state.studentToken))
      .send({ city: "Rabat", skills: ["react", "nodejs", "mongo"] })
      .expect(200);

    assert.deepEqual(response.body.data.user.skills, ["React", "Node.js", "MongoDB"]);
  });

  it("rejects unknown profile skills", async () => {
    const response = await api
      .patch("/api/auth/profile")
      .set(auth(state.studentToken))
      .send({ skills: ["React", "Imaginary Skill"] })
      .expect(400);

    assert.match(response.body.errors[0].message, /Unknown skill/i);
  });

  it("prevents students from updating company fields", async () => {
    await api
      .patch("/api/auth/profile")
      .set(auth(state.studentToken))
      .send({ companyName: "Fake Corp" })
      .expect(400);
  });

  it("uploads a PDF resume for a student", async () => {
    const response = await api
      .post("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .attach("resume", resumeA, {
        filename: "sara-cv.pdf",
        contentType: "application/pdf",
      })
      .expect(201);

    const resume = response.body.data.user.resume;

    assert.equal(resume.originalName, "sara-cv.pdf");
    assert.equal(resume.size, resumeA.length);
    assert.equal(resume.key, undefined);
    assert.equal(response.body.data.user.cv, "");
  });

  it("rejects uploaded files whose bytes are not a PDF", async () => {
    const response = await api
      .post("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .attach("resume", Buffer.from("this is not a pdf"), {
        filename: "fake.pdf",
        contentType: "application/pdf",
      })
      .expect(400);

    assert.match(response.body.message, /valid PDF/i);
  });

  it("rejects non-PDF resume uploads", async () => {
    await api
      .post("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .attach("resume", Buffer.from([0x89, 0x50, 0x4e, 0x47]), {
        filename: "cv.png",
        contentType: "image/png",
      })
      .expect(400);
  });

  it("rejects resumes larger than 5 MB", async () => {
    const oversized = Buffer.concat([resumeA, Buffer.alloc(5 * 1024 * 1024)]);

    const response = await api
      .post("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .attach("resume", oversized, {
        filename: "big-cv.pdf",
        contentType: "application/pdf",
      })
      .expect(413);

    assert.match(response.body.message, /5 MB/);
  });

  it("prevents companies from uploading a resume", async () => {
    await api
      .post("/api/auth/profile/resume")
      .set(auth(state.companyToken))
      .attach("resume", resumeA, {
        filename: "company-cv.pdf",
        contentType: "application/pdf",
      })
      .expect(403);
  });

  it("downloads the student's own resume", async () => {
    const response = await api
      .get("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .expect(200);

    assert.equal(response.headers["content-type"], "application/pdf");
    assert.match(response.headers["content-disposition"], /sara-cv\.pdf/);
    assert.equal(response.body.length, resumeA.length);
  });

  it("rejects a resume upload without a file", async () => {
    await api
      .post("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .expect(400);
  });

  it("enforces role restrictions", async () => {
    await api
      .post("/api/internships")
      .set(auth(state.studentToken))
      .send({
        title: "Student Attempt",
        description: "This should not be allowed for a student account.",
        city: "Rabat",
        duration: "3 months",
        requiredSkills: ["React"],
      })
      .expect(403);

    await api.get("/api/applications/mine").set(auth(state.companyToken)).expect(403);
    await api.get("/api/recommendations").set(auth(state.companyToken)).expect(403);
  });

  it("rejects internships with skills outside the catalog", async () => {
    const response = await api
      .post("/api/internships")
      .set(auth(state.companyToken))
      .send({
        title: "Invalid Skills Intern",
        description: "This internship uses a skill that is not standardized.",
        city: "Rabat",
        duration: "3 months",
        requiredSkills: ["React", "Underwater Basket Weaving"],
      })
      .expect(400);

    assert.match(response.body.errors[0].message, /Unknown skill/i);
  });

  it("creates an internship as a company", async () => {
    const response = await api
      .post("/api/internships")
      .set(auth(state.companyToken))
      .send({
        title: "Frontend Developer Intern",
        description: "Build responsive interfaces with React and Tailwind CSS.",
        city: "Rabat",
        duration: "6 months",
        requiredSkills: ["reactjs", "js", "tailwind"],
      })
      .expect(201);

    assert.equal(response.body.data.internship.status, "open");
    assert.equal(response.body.data.internship.company.companyName, "Acme Digital");
    assert.deepEqual(response.body.data.internship.requiredSkills, [
      "React",
      "JavaScript",
      "Tailwind CSS",
    ]);

    state.internshipId = response.body.data.internship.id;
  });

  it("creates and closes a second internship", async () => {
    const response = await api
      .post("/api/internships")
      .set(auth(state.companyToken))
      .send({
        title: "Backend Developer Intern",
        description: "Work on Express APIs and MongoDB data models.",
        city: "Casablanca",
        duration: "4 months",
        requiredSkills: ["Node.js", "MongoDB"],
        status: "closed",
      })
      .expect(201);

    state.closedInternshipId = response.body.data.internship.id;
  });

  it("lists, searches, filters, and paginates open internships", async () => {
    const list = await api.get("/api/internships").expect(200);
    assert.equal(list.body.data.internships.length, 1);
    assert.equal(list.body.data.internships[0].id, state.internshipId);

    const search = await api.get("/api/internships?search=Frontend").expect(200);
    assert.equal(search.body.data.internships.length, 1);

    const city = await api.get("/api/internships?city=Rabat").expect(200);
    assert.equal(city.body.data.internships.length, 1);

    const cityMiss = await api.get("/api/internships?city=Fes").expect(200);
    assert.equal(cityMiss.body.data.internships.length, 0);

    const skills = await api.get("/api/internships?skills=reactjs,js").expect(200);
    assert.equal(skills.body.data.internships.length, 1);

    const skillMiss = await api.get("/api/internships?skills=PHP").expect(200);
    assert.equal(skillMiss.body.data.internships.length, 0);

    const pagination = await api.get("/api/internships?page=1&limit=5").expect(200);
    assert.equal(pagination.body.data.pagination.limit, 5);
  });

  it("rejects invalid query parameters", async () => {
    await api.get("/api/internships?limit=500").expect(400);
  });

  it("returns internship details and hides closed internships from the public", async () => {
    const response = await api.get(`/api/internships/${state.internshipId}`).expect(200);
    assert.equal(response.body.data.internship.title, "Frontend Developer Intern");

    await api.get(`/api/internships/${state.closedInternshipId}`).expect(404);

    const ownerView = await api
      .get(`/api/internships/${state.closedInternshipId}`)
      .set(auth(state.companyToken))
      .expect(200);
    assert.equal(ownerView.body.data.internship.status, "closed");
  });

  it("rejects invalid internship identifiers", async () => {
    await api.get("/api/internships/not-an-id").expect(400);
  });

  it("prevents other companies from updating or deleting an internship", async () => {
    await api
      .patch(`/api/internships/${state.internshipId}`)
      .set(auth(state.otherCompanyToken))
      .send({ title: "Hijacked title" })
      .expect(403);

    await api
      .delete(`/api/internships/${state.internshipId}`)
      .set(auth(state.otherCompanyToken))
      .expect(403);
  });

  it("updates an internship as its owner", async () => {
    const response = await api
      .patch(`/api/internships/${state.internshipId}`)
      .set(auth(state.companyToken))
      .send({ duration: "5 months", requiredSkills: ["React", "JavaScript", "Tailwind CSS", "Git"] })
      .expect(200);

    assert.equal(response.body.data.internship.duration, "5 months");
    assert.ok(response.body.data.internship.requiredSkills.includes("Git"));
  });

  it("returns company internships with application summaries", async () => {
    const response = await api
      .get("/api/internships/mine")
      .set(auth(state.companyToken))
      .expect(200);

    assert.equal(response.body.data.summary.total, 2);
    assert.equal(response.body.data.summary.open, 1);
    assert.equal(response.body.data.summary.closed, 1);
  });

  it("requires a resume or CV summary before applying", async () => {
    const registration = await api
      .post("/api/auth/register")
      .send({
        name: "Nora NoResume",
        email: "nora@example.com",
        password: "Student123",
        role: "student",
        city: "Rabat",
      })
      .expect(201);

    state.secondStudentToken = registration.body.data.token;

    const response = await api
      .post("/api/applications")
      .set(auth(state.secondStudentToken))
      .send({ internshipId: state.internshipId })
      .expect(400);

    assert.match(response.body.message, /resume or add a CV summary/i);
  });

  it("applies to an open internship with a computed match score", async () => {
    const response = await api
      .post("/api/applications")
      .set(auth(state.studentToken))
      .send({
        internshipId: state.internshipId,
        coverLetter: "I build React applications and would love to join.",
      })
      .expect(201);

    const application = response.body.data.application;
    assert.equal(application.status, "sent");
    assert.ok(application.score > 0 && application.score <= 100);
    assert.ok(application.matchedSkills.includes("React"));
    assert.equal(application.statusHistory.length, 1);
    assert.equal(application.resume.originalName, "sara-cv.pdf");
    assert.equal(application.hasResume, true);

    state.applicationId = application.id;
  });

  it("prevents duplicate applications", async () => {
    const response = await api
      .post("/api/applications")
      .set(auth(state.studentToken))
      .send({ internshipId: state.internshipId })
      .expect(409);

    assert.match(response.body.message, /already applied/i);
  });

  it("prevents applications to closed internships", async () => {
    await api
      .post("/api/applications")
      .set(auth(state.studentToken))
      .send({ internshipId: state.closedInternshipId })
      .expect(400);
  });

  it("lists the student's applications with status counts", async () => {
    const response = await api
      .get("/api/applications/mine")
      .set(auth(state.studentToken))
      .expect(200);

    assert.equal(response.body.data.applications.length, 1);
    assert.equal(response.body.data.statusCounts.sent, 1);
    assert.equal(response.body.data.applications[0].internship.company.companyName, "Acme Digital");
  });

  it("lets the owning company view applicants", async () => {
    const response = await api
      .get(`/api/applications/internship/${state.internshipId}`)
      .set(auth(state.companyToken))
      .expect(200);

    assert.equal(response.body.data.applications.length, 1);
    assert.equal(response.body.data.applications[0].student.name, "Sara Student");

    await api
      .get(`/api/applications/internship/${state.internshipId}`)
      .set(auth(state.otherCompanyToken))
      .expect(403);
  });

  it("tracks status changes and enforces valid transitions", async () => {
    await api
      .patch(`/api/applications/${state.applicationId}/status`)
      .set(auth(state.studentToken))
      .send({ status: "viewed" })
      .expect(403);

    await api
      .patch(`/api/applications/${state.applicationId}/status`)
      .set(auth(state.companyToken))
      .send({ status: "accepted" })
      .expect(400);

    const viewed = await api
      .patch(`/api/applications/${state.applicationId}/status`)
      .set(auth(state.companyToken))
      .send({ status: "viewed" })
      .expect(200);

    assert.equal(viewed.body.data.application.status, "viewed");
    assert.deepEqual(viewed.body.data.application.allowedNextStatuses, ["interview", "rejected"]);

    const interview = await api
      .patch(`/api/applications/${state.applicationId}/status`)
      .set(auth(state.companyToken))
      .send({ status: "interview" })
      .expect(200);

    assert.equal(interview.body.data.application.status, "interview");

    const accepted = await api
      .patch(`/api/applications/${state.applicationId}/status`)
      .set(auth(state.companyToken))
      .send({ status: "accepted" })
      .expect(200);

    assert.equal(accepted.body.data.application.status, "accepted");
    assert.equal(accepted.body.data.application.statusHistory.length, 4);
  });

  it("returns application details to the student and owning company only", async () => {
    const studentView = await api
      .get(`/api/applications/${state.applicationId}`)
      .set(auth(state.studentToken))
      .expect(200);

    assert.equal(studentView.body.data.application.status, "accepted");

    await api
      .get(`/api/applications/${state.applicationId}`)
      .set(auth(state.otherCompanyToken))
      .expect(403);
  });

  it("lets the student and owning company download the application resume", async () => {
    const studentView = await api
      .get(`/api/applications/${state.applicationId}/resume`)
      .set(auth(state.studentToken))
      .expect(200);
    assert.equal(studentView.body.length, resumeA.length);

    const companyView = await api
      .get(`/api/applications/${state.applicationId}/resume`)
      .set(auth(state.companyToken))
      .expect(200);
    assert.equal(companyView.body.length, resumeA.length);
  });

  it("blocks unrelated users from downloading an application resume", async () => {
    await api
      .get(`/api/applications/${state.applicationId}/resume`)
      .set(auth(state.otherCompanyToken))
      .expect(403);

    await api
      .get(`/api/applications/${state.applicationId}/resume`)
      .set(auth(state.secondStudentToken))
      .expect(403);
  });

  it("keeps the application snapshot when the profile resume is replaced", async () => {
    await api
      .post("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .attach("resume", resumeB, {
        filename: "sara-cv-v2.pdf",
        contentType: "application/pdf",
      })
      .expect(201);

    const profileDownload = await api
      .get("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .expect(200);
    assert.equal(profileDownload.body.length, resumeB.length);

    const snapshotDownload = await api
      .get(`/api/applications/${state.applicationId}/resume`)
      .set(auth(state.studentToken))
      .expect(200);
    assert.equal(snapshotDownload.body.length, resumeA.length);
  });

  it("returns recommendations ranked and excludes applied internships", async () => {
    const response = await api
      .get("/api/recommendations")
      .set(auth(state.studentToken))
      .expect(200);

    assert.ok(Array.isArray(response.body.data.recommendations));
    assert.ok(
      response.body.data.recommendations.every(
        (recommendation) => recommendation.internship.id !== state.internshipId,
      ),
    );
    assert.ok(
      response.body.data.recommendations.every(
        (recommendation) => recommendation.matchPercentage <= 100,
      ),
    );
  });

  it("starts a conversation between a student and a company", async () => {
    const response = await api
      .post("/api/conversations")
      .set(auth(state.studentToken))
      .send({ participantId: state.companyId })
      .expect(201);

    assert.equal(response.body.data.conversation.participant.companyName, "Acme Digital");
    state.conversationId = response.body.data.conversation.id;

    const existing = await api
      .post("/api/conversations")
      .set(auth(state.studentToken))
      .send({ participantId: state.companyId })
      .expect(200);

    assert.equal(existing.body.data.conversation.id, state.conversationId);
  });

  it("prevents conversations with the same role or with yourself", async () => {
    await api
      .post("/api/conversations")
      .set(auth(state.studentToken))
      .send({ participantId: state.studentId })
      .expect(400);
  });

  it("sends messages and tracks unread state", async () => {
    await api
      .post(`/api/conversations/${state.conversationId}/messages`)
      .set(auth(state.studentToken))
      .send({ content: "Hello, I would like to discuss the internship." })
      .expect(201);

    const companyInbox = await api
      .get("/api/conversations")
      .set(auth(state.companyToken))
      .expect(200);

    assert.equal(companyInbox.body.data.conversations[0].unreadCount, 1);

    const messages = await api
      .get(`/api/conversations/${state.conversationId}/messages`)
      .set(auth(state.companyToken))
      .expect(200);

    assert.equal(messages.body.data.messages.length, 1);
    assert.equal(messages.body.data.participant.name, "Sara Student");

    await api
      .patch(`/api/conversations/${state.conversationId}/read`)
      .set(auth(state.companyToken))
      .expect(200);

    const unread = await api
      .get("/api/conversations/unread-count")
      .set(auth(state.companyToken))
      .expect(200);

    assert.equal(unread.body.data.count, 0);

    await api
      .post(`/api/conversations/${state.conversationId}/messages`)
      .set(auth(state.companyToken))
      .send({ content: "Thanks for reaching out, let us schedule a call." })
      .expect(201);

    const studentInbox = await api
      .get("/api/conversations")
      .set(auth(state.studentToken))
      .expect(200);

    assert.equal(studentInbox.body.data.conversations[0].unreadCount, 1);
    assert.match(studentInbox.body.data.conversations[0].lastMessage.content, /schedule a call/);
  });

  it("prevents unrelated users from reading a conversation", async () => {
    await api
      .get(`/api/conversations/${state.conversationId}/messages`)
      .set(auth(state.otherCompanyToken))
      .expect(403);

    await api
      .post(`/api/conversations/${state.conversationId}/messages`)
      .set(auth(state.otherCompanyToken))
      .send({ content: "Unauthorized message" })
      .expect(403);
  });

  it("returns the student dashboard with statistics and activity", async () => {
    const response = await api
      .get("/api/dashboard/student")
      .set(auth(state.studentToken))
      .expect(200);

    const { stats, recommendations, recentApplications } = response.body.data;

    assert.equal(stats.totalApplications, 1);
    assert.equal(stats.byStatus.accepted, 1);
    assert.equal(stats.unreadMessages, 1);
    assert.ok(Array.isArray(recommendations));
    assert.equal(recentApplications.length, 1);
    assert.ok(stats.profileCompletion > 0);
  });

  it("returns the company dashboard with statistics and charts data", async () => {
    const response = await api
      .get("/api/dashboard/company")
      .set(auth(state.companyToken))
      .expect(200);

    const { stats, applicationsPerInternship, recentApplications } = response.body.data;

    assert.equal(stats.totalInternships, 2);
    assert.equal(stats.openInternships, 1);
    assert.equal(stats.totalApplications, 1);
    assert.equal(stats.byStatus.accepted, 1);
    assert.equal(applicationsPerInternship.length, 1);
    assert.equal(recentApplications.length, 1);
  });

  it("removes the profile resume without deleting application snapshots", async () => {
    const response = await api
      .delete("/api/auth/profile/resume")
      .set(auth(state.studentToken))
      .expect(200);

    assert.equal(response.body.data.user.resume, null);

    await api.get("/api/auth/profile/resume").set(auth(state.studentToken)).expect(404);

    await api
      .get(`/api/applications/${state.applicationId}/resume`)
      .set(auth(state.studentToken))
      .expect(200);

    await api.delete("/api/auth/profile/resume").set(auth(state.studentToken)).expect(404);
  });

  it("changes the password and invalidates the previous token", async () => {
    await api
      .patch("/api/auth/password")
      .set(auth(state.studentToken))
      .send({ currentPassword: "Wrong1234", newPassword: "NewStudent123" })
      .expect(401);

    const response = await api
      .patch("/api/auth/password")
      .set(auth(state.studentToken))
      .send({ currentPassword: "Student123", newPassword: "NewStudent123" })
      .expect(200);

    const newToken = response.body.data.token;
    assert.ok(newToken);

    await api.get("/api/auth/me").set(auth(state.studentToken)).expect(401);
    await api.get("/api/auth/me").set(auth(newToken)).expect(200);

    await api
      .post("/api/auth/login")
      .send({ email: "sara@example.com", password: "Student123" })
      .expect(401);

    const login = await api
      .post("/api/auth/login")
      .send({ email: "sara@example.com", password: "NewStudent123" })
      .expect(200);

    state.studentToken = login.body.data.token;
  });

  it("deletes an internship and its applications", async () => {
    await api
      .delete(`/api/internships/${state.internshipId}`)
      .set(auth(state.companyToken))
      .expect(200);

    await api.get(`/api/internships/${state.internshipId}`).expect(404);

    const applications = await Application.find({ internshipId: state.internshipId });
    assert.equal(applications.length, 0);
  });
});
