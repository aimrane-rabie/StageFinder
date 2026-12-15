import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  MessageSquare,
  Sparkles,
  UserRound,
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
import { ProgressBar } from "../../components/ui/ProgressBar.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { formatRelativeTime } from "../../utils/format.js";

export const StudentDashboardPage = () => {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApiQuery(() => dashboardApi.student(), []);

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
  const recommendations = data?.recommendations || [];
  const recentApplications = data?.recentApplications || [];
  const firstName = user.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student dashboard"
        title={`Welcome back, ${firstName}`}
        description="Track your applications, review matched opportunities, and keep your profile ready."
        actions={
          <>
            <Button to="/internships" variant="outline">
              Browse internships
            </Button>
            <Button to="/student/recommendations">
              <Sparkles className="h-4 w-4" />
              View recommendations
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={FileText}
          label="Applications"
          value={stats.totalApplications ?? 0}
          hint="Total submitted"
          tone="brand"
        />
        <StatCard
          icon={MessageSquare}
          label="Interviews"
          value={stats.byStatus?.interview ?? 0}
          hint="In interview stage"
          tone="amber"
        />
        <StatCard
          icon={CheckCircle2}
          label="Accepted"
          value={stats.byStatus?.accepted ?? 0}
          hint="Offers accepted"
          tone="emerald"
        />
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">Profile completion</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <UserRound className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {stats.profileCompletion ?? 0}%
          </p>
          <ProgressBar value={stats.profileCompletion ?? 0} className="mt-2" />
          <Link
            to="/student/profile"
            className="mt-2 inline-block text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            Complete your profile
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Application status"
            description="Where your applications stand right now."
            action={
              <Link
                to="/student/applications"
                className="text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                View all
              </Link>
            }
          />
          <CardBody>
            <StatusChart counts={stats.byStatus || {}} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Recent activity"
            description="The latest updates on your applications."
            action={
              <Link
                to="/student/applications"
                className="text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                Manage
              </Link>
            }
          />
          <CardBody className="p-0">
            {recentApplications.length === 0 ? (
              <div className="px-5 py-8">
                <EmptyState
                  icon={FileText}
                  title="No applications yet"
                  description="Explore open internships and send your first application."
                  action={<Button to="/internships">Browse internships</Button>}
                  className="border-0 py-6"
                />
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentApplications.map((application) => (
                  <li key={application.id}>
                    <Link
                      to={`/student/applications/${application.id}`}
                      className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {application.internship?.title || "Internship"}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {application.internship?.company?.companyName ||
                            application.internship?.company?.name ||
                            "Company"}{" "}
                          · {formatRelativeTime(application.updatedAt)}
                        </p>
                      </div>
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

      <Card>
        <CardHeader
          title="Recommended for you"
          description="Roles scored against your skills, city, and availability."
          action={
            <Link
              to="/student/recommendations"
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              See all
            </Link>
          }
        />
        <CardBody>
          {recommendations.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No recommendations right now"
              description="Add more skills to your profile or check back when new internships are published."
              action={<Button to="/student/profile" variant="outline">Update profile</Button>}
              className="border-0 py-8"
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {recommendations.map((recommendation) => (
                <Link
                  key={recommendation.internship.id}
                  to={`/internships/${recommendation.internship.id}`}
                  className="rounded-xl border border-slate-200 p-4 transition hover:border-brand-300 hover:bg-brand-50/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">
                      {recommendation.internship.company?.companyName ||
                        recommendation.internship.company?.name}
                    </span>
                    <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">
                      {recommendation.matchPercentage}%
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold text-slate-900">
                    {recommendation.internship.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {recommendation.internship.city} · {recommendation.internship.duration}
                  </p>
                  <ProgressBar value={recommendation.matchPercentage} className="mt-3" />
                </Link>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
