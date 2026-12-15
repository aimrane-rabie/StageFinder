import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  Clock3,
  MapPin,
  Sparkles,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { recommendationsApi } from "../../api/dashboard.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { PageHeader } from "../../components/ui/PageHeader.jsx";
import { Card } from "../../components/ui/Card.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";
import { ProgressBar } from "../../components/ui/ProgressBar.jsx";
import { SkillTags } from "../../components/ui/SkillTags.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { Select } from "../../components/ui/Field.jsx";

export const RecommendationsPage = () => {
  const { user } = useAuth();
  const [limit, setLimit] = useState(9);
  const { data, loading, error, reload } = useApiQuery(
    () => recommendationsApi.list({ limit }),
    [limit],
  );
  const recommendations = data || [];
  const hasSkills = (user.skills || []).length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Matched opportunities"
        title="Recommended for you"
        description="Offers ranked by required skills, city, and availability. Your score explains every point."
        actions={
          <>
            <Select
              value={limit}
              onChange={(event) => setLimit(Number(event.target.value))}
              aria-label="Number of recommendations"
              className="w-40"
            >
              <option value={6}>Show 6</option>
              <option value={9}>Show 9</option>
              <option value={15}>Show 15</option>
            </Select>
            <Button to="/internships" variant="outline">
              Browse all internships
            </Button>
          </>
        }
      />

      {!hasSkills ? (
        <Alert type="warning" title="Add skills for better matches">
          Recommendations rely mainly on skills. Add at least three skills to your profile to improve
          your scores.{" "}
          <Link to="/student/profile" className="font-semibold underline underline-offset-2">
            Update profile
          </Link>
        </Alert>
      ) : null}

      {error ? (
        <Alert type="error" title="Could not load recommendations">
          {error}
          <button type="button" onClick={reload} className="ml-2 font-semibold underline">
            Retry
          </button>
        </Alert>
      ) : null}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="card space-y-3 p-5">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-9 w-28" />
            </div>
          ))}
        </div>
      ) : null}

      {!loading && !error && recommendations.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No recommendations yet"
          description={
            hasSkills
              ? "You may have applied to every open match. New offers will appear here as companies publish them."
              : "Add skills to your profile so we can score open internships against you."
          }
          action={
            hasSkills ? (
              <Button to="/internships">Browse internships</Button>
            ) : (
              <Button to="/student/profile">
                <UserRound className="h-4 w-4" />
                Complete profile
              </Button>
            )
          }
        />
      ) : null}

      {!loading && !error && recommendations.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {recommendations.map((recommendation) => {
            const internship = recommendation.internship;

            return (
              <Card
                key={internship.id}
                className="flex h-full flex-col p-5 transition hover:border-brand-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {internship.company?.companyName || internship.company?.name || "Company"}
                    </span>
                  </p>
                  <Badge variant="brand">{recommendation.matchPercentage}% match</Badge>
                </div>

                <h2 className="mt-2 text-base font-semibold leading-snug text-slate-900">
                  <Link to={`/internships/${internship.id}`} className="hover:text-brand-700">
                    {internship.title}
                  </Link>
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {internship.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 className="h-3.5 w-3.5" />
                    {internship.duration}
                  </span>
                </div>

                <ProgressBar value={recommendation.matchPercentage} className="mt-4" />

                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-slate-50 p-2">
                    <p className="font-semibold text-slate-900">
                      {recommendation.breakdown?.skills ?? 0}/70
                    </p>
                    <p className="text-slate-500">Skills</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2">
                    <p className="font-semibold text-slate-900">
                      {recommendation.breakdown?.city ?? 0}/20
                    </p>
                    <p className="text-slate-500">City</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2">
                    <p className="font-semibold text-slate-900">
                      {recommendation.breakdown?.availability ?? 0}/10
                    </p>
                    <p className="text-slate-500">Open</p>
                  </div>
                </div>

                <div className="mt-4 flex-1 space-y-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">
                      Matched skills
                    </p>
                    <SkillTags
                      skills={recommendation.matchedSkills}
                      variant="match"
                      limit={4}
                      className="mt-1.5"
                    />
                  </div>
                  {recommendation.missingSkills?.length > 0 ? (
                    <div>
                      <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-rose-500">
                        <TriangleAlert className="h-3 w-3" />
                        Skills to develop
                      </p>
                      <SkillTags
                        skills={recommendation.missingSkills}
                        variant="missing"
                        limit={4}
                        className="mt-1.5"
                      />
                    </div>
                  ) : null}
                </div>

                <Link
                  to={`/internships/${internship.id}`}
                  className="mt-5 inline-flex items-center gap-1 border-t border-slate-100 pt-4 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  View internship
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
