import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Sparkles,
  UserRound,
} from "lucide-react";
import { applicationsApi } from "../../api/applications.js";
import { conversationsApi } from "../../api/conversations.js";
import { getErrorMessage } from "../../api/client.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getStatusMeta } from "../../utils/constants.js";
import { formatDateTime } from "../../utils/format.js";
import { PageLoader } from "../../components/ui/Spinner.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardBody, CardHeader } from "../../components/ui/Card.jsx";
import { StatusBadge } from "../../components/ui/StatusBadge.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { Avatar } from "../../components/ui/Avatar.jsx";
import { ProgressBar } from "../../components/ui/ProgressBar.jsx";
import { SkillTags } from "../../components/ui/SkillTags.jsx";
import { ResumeAttachment } from "../../components/resume/ResumeAttachment.jsx";

const NEXT_STATUS_LABELS = {
  viewed: "Mark as viewed",
  interview: "Move to interview",
  accepted: "Accept candidate",
  rejected: "Reject application",
};

const NEXT_STATUS_VARIANTS = {
  viewed: "outline",
  interview: "primary",
  accepted: "success",
  rejected: "danger",
};

export const ApplicationDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, reload } = useApiQuery(() => applicationsApi.getById(id), [id]);
  const [updatingStatus, setUpdatingStatus] = useState("");
  const [statusError, setStatusError] = useState("");
  const [contacting, setContacting] = useState(false);

  const application = data;
  const isCompany = user.role === "company";

  if (loading && !application) {
    return <PageLoader label="Loading application" />;
  }

  if (error || !application) {
    return (
      <div className="space-y-4">
        <Alert type="error" title="Application unavailable">
          {error || "This application could not be found."}
        </Alert>
        <Button to={isCompany ? "/company/applicants" : "/student/applications"} variant="outline">
          <ArrowLeft className="h-4 w-4" />
          Back to applications
        </Button>
      </div>
    );
  }

  const internship = application.internship;
  const company = internship?.company;
  const student = application.student;
  const companyName = company?.companyName || company?.name || "Company";
  const contactId = isCompany ? application.studentId : internship?.companyId;
  const contactName = isCompany ? student?.name || "Student" : companyName;

  const changeStatus = async (status) => {
    setStatusError("");
    setUpdatingStatus(status);

    try {
      await applicationsApi.updateStatus(application.id, status);
      showToast(`Application moved to ${getStatusMeta(status).label.toLowerCase()}`, "success");
      reload();
    } catch (requestError) {
      setStatusError(getErrorMessage(requestError));
    } finally {
      setUpdatingStatus("");
    }
  };

  const startConversation = async () => {
    if (!contactId) {
      return;
    }

    setContacting(true);

    try {
      const conversation = await conversationsApi.start(contactId);
      navigate(`/${user.role}/messages?conversation=${conversation.id}`);
    } catch (requestError) {
      showToast(getErrorMessage(requestError), "error");
    } finally {
      setContacting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to={isCompany ? "/company/applicants" : "/student/applications"}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to applications
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-7 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={application.status} />
          <span className="text-xs text-brand-100">
            Applied {formatDateTime(application.createdAt)}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
          {internship?.title || "Internship removed"}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-brand-100">
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4" />
            {companyName}
          </span>
          {internship?.city ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {internship.city}
            </span>
          ) : null}
          {isCompany && student ? (
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="h-4 w-4" />
              {student.name}
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Match analysis" description="How this application was scored." />
            <CardBody>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-3xl font-bold text-slate-900">{application.score}%</p>
                  <p className="text-xs text-slate-500">Overall match score</p>
                </div>
                <Badge variant={application.cityMatch ? "success" : "neutral"}>
                  {application.cityMatch ? "Same city" : "Different city"}
                </Badge>
              </div>
              <ProgressBar value={application.score} className="mt-3" />
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                    Matched skills
                  </p>
                  <SkillTags
                    skills={application.matchedSkills}
                    variant="match"
                    className="mt-2"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-rose-500">
                    Missing skills
                  </p>
                  <SkillTags
                    skills={application.missingSkills}
                    variant="missing"
                    className="mt-2"
                  />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Cover letter" />
            <CardBody>
              {application.coverLetter ? (
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {application.coverLetter}
                </p>
              ) : (
                <p className="text-sm text-slate-400">No cover letter was provided.</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Status history" description="Every stage this application passed through." />
            <CardBody>
              {application.statusHistory?.length ? (
                <ol className="space-y-4">
                  {application.statusHistory.map((entry, index) => {
                    const meta = getStatusMeta(entry.status);
                    const isLast = index === application.statusHistory.length - 1;

                    return (
                      <li key={`${entry.status}-${entry.changedAt}`} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <span className={`mt-1 h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                          {!isLast ? <span className="mt-1 h-full w-px flex-1 bg-slate-200" /> : null}
                        </div>
                        <div className="pb-1">
                          <p className="text-sm font-semibold text-slate-900">{meta.label}</p>
                          <p className="text-xs text-slate-500">{formatDateTime(entry.changedAt)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="text-sm text-slate-400">No status changes recorded.</p>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5">
          {isCompany && student ? (
            <Card>
              <CardHeader title="Applicant" />
              <CardBody>
                <div className="flex items-center gap-3">
                  <Avatar name={student.name} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{student.name}</p>
                    <a
                      href={`mailto:${student.email}`}
                      className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {student.email}
                    </a>
                  </div>
                </div>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-400">City</dt>
                    <dd className="font-medium text-slate-700">{student.city || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Education</dt>
                    <dd className="font-medium text-slate-700">
                      {student.education || "Not provided"}
                    </dd>
                  </div>
                </dl>
                <div className="mt-4">
                  <p className="text-xs text-slate-400">Skills</p>
                  <SkillTags skills={student.skills} variant="brand" className="mt-1.5" />
                </div>
                {application.resume ? (
                  <div className="mt-4">
                    <p className="text-xs text-slate-400">Resume</p>
                    <ResumeAttachment
                      className="mt-1.5"
                      resume={application.resume}
                      loadFile={() => applicationsApi.downloadResume(application.id)}
                      title="Applicant resume"
                    />
                  </div>
                ) : (
                  <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                    No resume file was attached to this application.
                  </p>
                )}
                {student.cv ? (
                  <div className="mt-4">
                    <p className="text-xs text-slate-400">CV summary</p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {student.cv}
                    </p>
                  </div>
                ) : null}
                <Button
                  variant="outline"
                  onClick={startConversation}
                  loading={contacting}
                  fullWidth
                  className="mt-5"
                >
                  <MessageSquare className="h-4 w-4" />
                  Message {student.name.split(" ")[0]}
                </Button>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardHeader title="Company" />
              <CardBody>
                <div className="flex items-center gap-3">
                  <Avatar name={companyName} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{companyName}</p>
                    <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {company?.city || internship?.city || "Location not set"}
                    </p>
                  </div>
                </div>
                {company?.description ? (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{company.description}</p>
                ) : null}
                <div className="mt-4 flex flex-col gap-2">
                  {internship ? (
                    <Button to={`/internships/${internship.id}`} variant="outline" fullWidth>
                      View internship
                    </Button>
                  ) : null}
                  <Button
                    onClick={startConversation}
                    loading={contacting}
                    disabled={!contactId}
                    fullWidth
                  >
                    <MessageSquare className="h-4 w-4" />
                    Contact company
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}

          {!isCompany && application.resume ? (
            <Card>
              <CardHeader
                title="Resume attached"
                description="This is the copy the company received with your application."
              />
              <CardBody>
                <ResumeAttachment
                  resume={application.resume}
                  loadFile={() => applicationsApi.downloadResume(application.id)}
                  title="Your resume"
                />
              </CardBody>
            </Card>
          ) : null}

          {isCompany ? (
            <Card>
              <CardHeader
                title="Decision"
                description="Move the candidate to the next stage of your process."
              />
              <CardBody>
                {statusError ? (
                  <Alert type="error" className="mb-4">
                    {statusError}
                  </Alert>
                ) : null}
                {application.allowedNextStatuses?.length ? (
                  <div className="flex flex-col gap-2">
                    {application.allowedNextStatuses.map((status) => (
                      <Button
                        key={status}
                        variant={NEXT_STATUS_VARIANTS[status] || "primary"}
                        onClick={() => changeStatus(status)}
                        loading={updatingStatus === status}
                        disabled={Boolean(updatingStatus) && updatingStatus !== status}
                        fullWidth
                      >
                        {status === "accepted" ? <CheckCircle2 className="h-4 w-4" /> : null}
                        {NEXT_STATUS_LABELS[status] || status}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                    This application is in a final state. No further changes are possible.
                  </p>
                )}
                <p className="mt-3 text-xs text-slate-400">
                  Status changes are visible to the student and recorded in the timeline.
                </p>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardHeader title="What happens next" />
              <CardBody>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex gap-2">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                    The company reviews your profile, cover letter, and match score.
                  </li>
                  <li className="flex gap-2">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                    You will see every status change here and in your dashboard.
                  </li>
                  <li className="flex gap-2">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                    Use messages if you need to share availability or ask a question.
                  </li>
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
