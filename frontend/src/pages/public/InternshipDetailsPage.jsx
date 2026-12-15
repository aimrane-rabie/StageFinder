import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageSquare,
  Pencil,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { internshipsApi } from "../../api/internships.js";
import { applicationsApi } from "../../api/applications.js";
import { conversationsApi } from "../../api/conversations.js";
import { getErrorMessage, getFieldErrors } from "../../api/client.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { applicationFormSchema } from "../../schemas/forms.js";
import { formatDate } from "../../utils/format.js";
import { Badge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { Textarea } from "../../components/ui/Field.jsx";
import { Modal } from "../../components/ui/Modal.jsx";
import { PageLoader } from "../../components/ui/Spinner.jsx";
import { SkillTags } from "../../components/ui/SkillTags.jsx";
import { ProgressBar } from "../../components/ui/ProgressBar.jsx";
import { Avatar } from "../../components/ui/Avatar.jsx";

const MetaItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-2.5">
    <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
      <Icon className="h-4 w-4" />
    </span>
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-800">{value}</p>
    </div>
  </div>
);

export const InternshipDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, reload } = useApiQuery(() => internshipsApi.getById(id), [id]);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applied, setApplied] = useState(false);
  const [serverError, setServerError] = useState("");
  const [contacting, setContacting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: { coverLetter: "" },
  });

  useEffect(() => {
    setApplied(Boolean(data?.hasApplied));
  }, [data]);

  const internship = data?.internship;
  const match = data?.match;
  const isOwner = user?.role === "company" && internship?.companyId === user?.id;
  const isOpen = internship?.status === "open";
  const canApply = Boolean(user?.resume || user?.cv?.trim());

  const submitApplication = async (values) => {
    setServerError("");

    try {
      await applicationsApi.apply({ internshipId: id, coverLetter: values.coverLetter });
      setApplied(true);
      setApplyOpen(false);
      reset();
      showToast("Application submitted successfully", "success");
      reload();
    } catch (requestError) {
      const fieldErrors = getFieldErrors(requestError);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        if (field === "coverLetter" || field === "internshipId") {
          setError(field, { message });
        }
      });
      setServerError(getErrorMessage(requestError));
    }
  };

  const startConversation = async () => {
    if (!internship?.companyId) {
      return;
    }

    setContacting(true);

    try {
      const conversation = await conversationsApi.start(internship.companyId);
      navigate(`/student/messages?conversation=${conversation.id}`);
    } catch (requestError) {
      showToast(getErrorMessage(requestError), "error");
    } finally {
      setContacting(false);
    }
  };

  if (loading) {
    return <PageLoader label="Loading internship" />;
  }

  if (error || !internship) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-xl">
          <Alert type="error" title="Internship unavailable">
            {error || "This internship could not be found."}
          </Alert>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={reload}>
              Retry
            </Button>
            <Button to="/internships">Back to internships</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50">
      <div className="container-page py-8">
        <Link
          to="/internships"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to internships
        </Link>

        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-8 text-white sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-white/15 text-white ring-white/20">
              {isOpen ? "Open for applications" : "Applications closed"}
            </Badge>
            <span className="text-xs text-brand-100">Posted {formatDate(internship.createdAt)}</span>
          </div>
          <h1 className="mt-4 max-w-3xl text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            {internship.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-brand-100">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4" />
              {internship.company?.companyName || internship.company?.name || "Company"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {internship.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-4 w-4" />
              {internship.duration}
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900">About the internship</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {internship.description}
              </p>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900">Required skills</h2>
              <p className="mt-1 text-sm text-slate-500">
                These are the skills used to score your match.
              </p>
              <SkillTags skills={internship.requiredSkills} variant="brand" className="mt-4" />
            </Card>

            {match ? (
              <Card className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Your match</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Transparent score based on skills, location, and availability.
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-brand-700">{match.percentage}%</p>
                    <p className="text-xs text-slate-400">overall match</p>
                  </div>
                </div>
                <ProgressBar value={match.percentage} className="mt-4" />
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Skills</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      {match.breakdown.skills}/70
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Location</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      {match.breakdown.city}/20
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Availability</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      {match.breakdown.availability}/10
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                      Matched skills
                    </p>
                    <SkillTags
                      skills={match.matchedSkills}
                      variant="match"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-rose-500">
                      Skills to develop
                    </p>
                    <SkillTags
                      skills={match.missingSkills}
                      variant="missing"
                      className="mt-2"
                    />
                  </div>
                </div>
                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                  {match.reasons.map((reason) => (
                    <li key={reason} className="flex items-start gap-2 text-sm text-slate-600">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                      {reason}
                    </li>
                  ))}
                </ul>
              </Card>
            ) : null}
          </div>

          <div className="space-y-5">
            <Card className="p-5">
              {isOwner ? (
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Manage this internship</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    This is your offer. Update the details or review applicants.
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    <Button to={`/company/internships/${internship.id}/edit`} variant="outline">
                      <Pencil className="h-4 w-4" />
                      Edit internship
                    </Button>
                    <Button to={`/company/internships/${internship.id}/applicants`}>
                      <Users className="h-4 w-4" />
                      View applicants
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {isOpen ? "Ready to apply?" : "Applications are closed"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {isOpen
                      ? "Send a short cover letter and track every status change from your dashboard."
                      : "This offer is no longer accepting applications."}
                  </p>
                  {!user ? (
                    <Button
                      to="/login"
                      state={{ from: `/internships/${internship.id}` }}
                      className="mt-4"
                      fullWidth
                    >
                      Log in to apply
                    </Button>
                  ) : user.role === "student" ? (
                    <div className="mt-4 space-y-2">
                      {applied ? (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                            <CheckCircle2 className="h-4 w-4" />
                            You have applied
                          </p>
                          <Link
                            to="/student/applications"
                            className="mt-1 inline-block text-xs font-medium text-emerald-700 underline underline-offset-2"
                          >
                            Track this application
                          </Link>
                        </div>
                      ) : (
                        <Button
                          onClick={() => setApplyOpen(true)}
                          disabled={!isOpen}
                          fullWidth
                        >
                          <Send className="h-4 w-4" />
                          Apply now
                        </Button>
                      )}
                      {internship.companyId ? (
                        <Button
                          variant="outline"
                          onClick={startConversation}
                          loading={contacting}
                          fullWidth
                        >
                          <MessageSquare className="h-4 w-4" />
                          Contact company
                        </Button>
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                      You are signed in as a company. Students can apply to this offer.
                    </p>
                  )}
                </div>
              )}
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Company
              </p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar
                  name={internship.company?.companyName || internship.company?.name}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {internship.company?.companyName || internship.company?.name}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {internship.company?.city || internship.city}
                  </p>
                </div>
              </div>
              {internship.company?.description ? (
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {internship.company.description}
                </p>
              ) : null}
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Offer details
              </p>
              <div className="mt-4 space-y-4">
                <MetaItem icon={MapPin} label="Location" value={internship.city} />
                <MetaItem icon={Clock3} label="Duration" value={internship.duration} />
                <MetaItem
                  icon={CalendarDays}
                  label="Published"
                  value={formatDate(internship.createdAt)}
                />
                <MetaItem
                  icon={Users}
                  label="Status"
                  value={isOpen ? "Accepting applications" : "Closed"}
                />
              </div>
            </Card>
          </div>
        </div>
      </div>

      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Apply to this internship"
        description="Your profile skills and city are included automatically in the match score."
        footer={
          <>
            <Button variant="outline" onClick={() => setApplyOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="apply-form"
              loading={isSubmitting}
              disabled={!canApply}
            >
              Submit application
            </Button>
          </>
        }
      >
        <form id="apply-form" onSubmit={handleSubmit(submitApplication)} className="space-y-4">
          {serverError ? <Alert type="error">{serverError}</Alert> : null}

          {user?.resume ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Resume attached
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-slate-800">
                  {user.resume.originalName}
                </p>
                <Link
                  to="/student/profile"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Change
                </Link>
              </div>
            </div>
          ) : user?.cv ? (
            <Alert type="info">
              No resume file attached. Your CV summary will be shared instead.{" "}
              <Link to="/student/profile" className="font-semibold underline">
                Upload a resume
              </Link>
            </Alert>
          ) : (
            <Alert type="warning">
              Upload a resume or add a CV summary before applying.{" "}
              <Link to="/student/profile" className="font-semibold underline">
                Go to your profile
              </Link>
            </Alert>
          )}

          <Textarea
            label="Cover letter"
            rows={7}
            placeholder="Explain why you are interested and what you can contribute."
            hint="Optional, up to 3000 characters."
            error={errors.coverLetter?.message}
            {...register("coverLetter")}
          />
        </form>
      </Modal>
    </div>
  );
};
