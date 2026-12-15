import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  FileText,
  MessageSquare,
  Plus,
  Users,
} from "lucide-react";
import { dashboardApi } from "../../api/dashboard.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { PageHeader } from "../../components/ui/PageHeader.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { StatCard } from "../../components/ui/StatCard.jsx";
import { Card, CardBody, CardHeader } from "../../components/ui/Card.jsx";
import { StatusBadge } from "../../components/ui/StatusBadge.jsx";
import { StatusChart } from "../../components/dashboard/StatusChart.jsx";
import { ApplicationsBarChart } from "../../components/dashboard/ApplicationsBarChart.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { formatRelativeTime } from "../../utils/format.js";

export const CompanyDashboardPage = () => {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApiQuery(() => dashboardApi.company(), []);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert type="error" title="Could not load your dashboard">
        {error}
        <button type="button" onClick={reload} className="ml-2 font-semibold underline">
          Retry
        </button>
      </Alert>
    );
  }

  const stats = data?.stats || {};
  const applicationsPerInternship = data?.applicationsPerInternship || [];
  const recentApplications = data?.recentApplications || [];
  const companyName = user.companyName || user.name;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Company dashboard"
        title={companyName}
        description="Track your offers, review fresh applicants, and keep candidates moving."
        actions={
          <>
            <Button to="/company/internships" variant="outline">
              Manage internships
            </Button>
            <Button to="/company/internships/new">
              <Plus className="h-4 w-4" />
              Post internship
            </Button>
          </>
        }
      />

      {!user.companyName ? (
        <Alert type="warning" title="Complete your company profile">
          Add a company name before publishing internships.{" "}
          <Link to="/company/profile" className="font-semibold underline underline-offset-2">
            Update profile
          </Link>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={BriefcaseBusiness}
          label="Total internships"
          value={stats.totalInternships ?? 0}
          hint={`${stats.openInternships ?? 0} open · ${stats.closedInternships ?? 0} closed`}
          tone="brand"
        />
        <StatCard
          icon={CheckCircle2}
          label="Open offers"
          value={stats.openInternships ?? 0}
          hint="Currently accepting applications"
          tone="emerald"
        />
        <StatCard
          icon={Users}
          label="Applications"
          value={stats.totalApplications ?? 0}
          hint="Across all your internships"
          tone="blue"
        />
        <StatCard
          icon={MessageSquare}
          label="Unread messages"
          value={stats.unreadMessages ?? 0}
          hint="Replies from students"
          tone="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Applications per internship"
            description="Your offers with the most candidate interest."
            action={
              <Link
                to="/company/applicants"
                className="text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                All applicants
              </Link>
            }
          />
          <CardBody>
            <ApplicationsBarChart data={applicationsPerInternship} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Application status"
            description="Where your candidate pipeline stands."
          />
          <CardBody>
            <StatusChart counts={stats.byStatus || {}} />
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Latest applicants"
          description="The newest applications across your offers."
          action={
            <Link
              to="/company/applicants"
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Review all
            </Link>
          }
        />
        <CardBody className="p-0">
          {recentApplications.length === 0 ? (
            <div className="px-5 py-8">
              <EmptyState
                icon={FileText}
                title="No applications yet"
                description="Publish an internship and share it with students to start receiving applications."
                action={
                  <Button to="/company/internships/new">
                    <Plus className="h-4 w-4" />
                    Post internship
                  </Button>
                }
                className="border-0 py-6"
              />
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentApplications.map((application) => (
                <li key={application.id}>
                  <Link
                    to={`/company/applications/${application.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {application.student?.name || "Student"}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {application.internship?.title || "Internship"} ·{" "}
                        {formatRelativeTime(application.createdAt)}
                      </p>
                    </div>
                    <span className="hidden text-sm font-semibold text-slate-600 sm:block">
                      {application.score}%
                    </span>
                    <StatusBadge status={application.status} />
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
