import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  GraduationCap,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { internshipsApi } from "../../api/internships.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { InternshipCard } from "../../components/internships/InternshipCard.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { SkillTags } from "../../components/ui/SkillTags.jsx";
import { formatDate } from "../../utils/format.js";

const STUDENT_STEPS = [
  "Create a profile with your skills, city, and education.",
  "Browse roles or use recommendations scored against your profile.",
  "Apply, track each status change, and message companies directly.",
];

const COMPANY_STEPS = [
  "Create a company profile and publish internship offers.",
  "Review applicants with match scores and cover letters.",
  "Move candidates through reviewed, interview, accepted, or rejected.",
];

export const LandingPage = () => {
  const { data, loading } = useApiQuery(() => internshipsApi.list({ limit: 3 }), []);
  const featured = data?.internships || [];
  const totalOpen = data?.pagination?.total || 0;
  const preview = featured[0];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.12),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.08),transparent_40%)]" />
        <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <Badge variant="brand" className="px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Internships, matched to your skills
            </Badge>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Where ambitious students meet forward-thinking companies.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              StageFinder brings internship discovery, applications, status tracking, and direct
              messaging into a single focused workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button to="/internships" size="lg">
                Browse internships
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/register" size="lg" variant="outline">
                Create an account
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Student and company accounts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Transparent match scoring
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-brand-200/60 to-emerald-100/60 blur-2xl" />
            <div className="relative card overflow-hidden p-0">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <BriefcaseBusiness className="h-4 w-4" />
                  </span>
                  Featured opportunity
                </div>
                <Badge variant="success">Open</Badge>
              </div>
              {loading ? (
                <div className="space-y-3 p-5">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-6 w-4/5" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                  <Skeleton className="h-9 w-32" />
                </div>
              ) : preview ? (
                <div className="p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {preview.company?.companyName || preview.company?.name}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">{preview.title}</h2>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {preview.city}
                    </span>
                    <span>{preview.duration}</span>
                    <span>Posted {formatDate(preview.createdAt)}</span>
                  </div>
                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {preview.description}
                  </p>
                  <div className="mt-4">
                    <SkillTags skills={preview.requiredSkills} limit={4} />
                  </div>
                  <Button to={`/internships/${preview.id}`} className="mt-5" fullWidth>
                    View internship
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="p-6">
                  <h2 className="text-lg font-semibold text-slate-900">Fresh roles are on the way</h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Companies publish new internships regularly. Create an account to get matched as
                    soon as they go live.
                  </p>
                  <Button to="/register" className="mt-5">
                    Join StageFinder
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="container-page grid gap-6 py-10 sm:grid-cols-3">
          <div>
            <p className="text-3xl font-bold text-slate-900">{loading ? "—" : totalOpen}</p>
            <p className="mt-1 text-sm text-slate-500">Open internships available right now</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-slate-900">2</p>
            <p className="mt-1 text-sm text-slate-500">Tailored experiences for students and companies</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-slate-900">1</p>
            <p className="mt-1 text-sm text-slate-500">Workspace for applications, status, and messages</p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="container-page py-16 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">How it works</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            A clear path from discovery to decision
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Each account type gets a dedicated workspace. No noisy feeds, no unclear next steps.
          </p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">For students</h3>
                <p className="text-sm text-slate-500">Find, apply, and follow every step.</p>
              </div>
            </div>
            <ol className="mt-5 space-y-4">
              {STUDENT_STEPS.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-slate-600">{step}</p>
                </li>
              ))}
            </ol>
            <Button to="/register" variant="outline" className="mt-6">
              Join as a student
            </Button>
          </div>
          <div id="for-companies" className="card p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">For companies</h3>
                <p className="text-sm text-slate-500">Publish, review, and decide.</p>
              </div>
            </div>
            <ol className="mt-5 space-y-4">
              {COMPANY_STEPS.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-slate-600">{step}</p>
                </li>
              ))}
            </ol>
            <Button to="/register" variant="outline" className="mt-6">
              Join as a company
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
                Latest opportunities
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Open internships
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Live offers published by companies on StageFinder.
              </p>
            </div>
            <Link
              to="/internships"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? [0, 1, 2].map((item) => (
                  <div key={item} className="card space-y-3 p-5">
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-8 w-28" />
                  </div>
                ))
              : featured.map((internship) => (
                  <InternshipCard key={internship.id} internship={internship} />
                ))}
          </div>
          {!loading && featured.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
              <Search className="mx-auto h-6 w-6 text-slate-400" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                No internships published yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Be the first company to publish an opportunity.
              </p>
              <Button to="/register" className="mt-5">
                Create a company account
              </Button>
            </div>
          ) : null}
        </div>
      </section>

      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-center sm:px-12 lg:py-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.45),transparent_60%)]" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Start with the profile you already have.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Add your skills and city, then let StageFinder surface the internships that fit. Companies
              get the same clarity on the other side.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button to="/register" size="lg">
                Create your account
              </Button>
              <Button to="/internships" size="lg" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
                Explore internships
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
