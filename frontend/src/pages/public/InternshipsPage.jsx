import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, Search, X } from "lucide-react";
import { internshipsApi } from "../../api/internships.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { InternshipCard } from "../../components/internships/InternshipCard.jsx";
import { Input, Select } from "../../components/ui/Field.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { Pagination } from "../../components/ui/Pagination.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";
import { SkillPicker } from "../../components/skills/SkillPicker.jsx";
import { canonicalSkill } from "../../../../shared/skills.js";

const parseSkills = (value) =>
  value
    ? value
        .split(",")
        .map((skill) => canonicalSkill(skill) || skill.trim())
        .filter(Boolean)
    : [];

const EMPTY_FILTERS = {
  search: "",
  city: "",
  skills: [],
  duration: "",
  sort: "newest",
};

export const InternshipsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [filters, setFilters] = useState(() => ({
    search: searchParams.get("search") || "",
    city: searchParams.get("city") || "",
    skills: parseSkills(searchParams.get("skills")),
    duration: searchParams.get("duration") || "",
    sort: searchParams.get("sort") || "newest",
  }));
  const [showFilters, setShowFilters] = useState(true);
  const page = Number.parseInt(searchParams.get("page"), 10) || 1;
  const queryString = searchParams.toString();

  useEffect(() => {
    setFilters({
      search: searchParams.get("search") || "",
      city: searchParams.get("city") || "",
      skills: parseSkills(searchParams.get("skills")),
      duration: searchParams.get("duration") || "",
      sort: searchParams.get("sort") || "newest",
    });
  }, [queryString]);

  const { data, loading, error, reload } = useApiQuery(
    () =>
      internshipsApi.list({
        page,
        limit: 9,
        search: filters.search,
        city: filters.city,
        skills: filters.skills.join(","),
        duration: filters.duration,
        sort: filters.sort,
      }),
    [queryString],
  );

  const updateFilter = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
  };

  const applyFilters = (event) => {
    event.preventDefault();
    const params = {};

    if (filters.search.trim()) params.search = filters.search.trim();
    if (filters.city.trim()) params.city = filters.city.trim();
    if (filters.skills.length > 0) params.skills = filters.skills.join(",");
    if (filters.duration.trim()) params.duration = filters.duration.trim();
    if (filters.sort && filters.sort !== "newest") params.sort = filters.sort;

    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearchParams({});
  };

  const changePage = (nextPage) => {
    const params = Object.fromEntries(searchParams.entries());
    params.page = String(nextPage);
    setSearchParams(params);
  };

  const hasFilters =
    filters.search ||
    filters.city ||
    filters.skills.length > 0 ||
    filters.duration ||
    filters.sort !== "newest";

  return (
    <div className="bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="container-page py-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
                Opportunities
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Find your next internship
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-500">
                Search open offers by title, city, skills, and duration. Every listing comes from a
                company on StageFinder.
              </p>
            </div>
            {user?.role === "student" ? (
              <Button to="/student/recommendations" variant="outline">
                View recommended roles
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        <form onSubmit={applyFilters} className="card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Filter className="h-4 w-4 text-slate-400" />
              Search and filters
            </p>
            <button
              type="button"
              className="text-sm font-medium text-brand-600 hover:text-brand-700 sm:hidden"
              onClick={() => setShowFilters((current) => !current)}
            >
              {showFilters ? "Hide" : "Show"}
            </button>
          </div>
          <div className={`mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-12 ${showFilters ? "" : "hidden sm:grid"}`}>
            <div className="lg:col-span-4">
              <Input
                label="Search"
                placeholder="Title or description"
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
              />
            </div>
            <div className="lg:col-span-2">
              <Input
                label="City"
                placeholder="Any city"
                value={filters.city}
                onChange={(event) => updateFilter("city", event.target.value)}
              />
            </div>
            <div className="lg:col-span-3">
              <SkillPicker
                label="Skills"
                placeholder="React, Node.js"
                hint="Choose standardized skills"
                value={filters.skills}
                onChange={(skills) => updateFilter("skills", skills)}
                maxSkills={5}
              />
            </div>
            <div className="lg:col-span-2">
              <Input
                label="Duration"
                placeholder="e.g. 6 months"
                value={filters.duration}
                onChange={(event) => updateFilter("duration", event.target.value)}
              />
            </div>
            <div className="lg:col-span-1">
              <Select
                label="Sort"
                value={filters.sort}
                onChange={(event) => updateFilter("sort", event.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title">Title</option>
              </Select>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button type="submit">
              <Search className="h-4 w-4" />
              Search
            </Button>
            {hasFilters ? (
              <Button type="button" variant="ghost" onClick={clearFilters}>
                <X className="h-4 w-4" />
                Clear filters
              </Button>
            ) : null}
          </div>
        </form>

        <div className="mt-8 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            {loading
              ? "Loading internships…"
              : `${data?.pagination?.total || 0} open ${
                  data?.pagination?.total === 1 ? "internship" : "internships"
                } found`}
          </p>
        </div>

        {error ? (
          <div className="mt-4">
            <Alert type="error" title="Could not load internships">
              {error}
              <button
                type="button"
                onClick={reload}
                className="ml-2 font-semibold underline underline-offset-2"
              >
                Retry
              </button>
            </Alert>
          </div>
        ) : null}

        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="card space-y-3 p-5">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-8 w-28" />
                </div>
              ))
            : data?.internships?.map((internship) => (
                <InternshipCard key={internship.id} internship={internship} />
              ))}
        </div>

        {!loading && !error && data?.internships?.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={Search}
            title="No internships match these filters"
            description="Try a broader city, fewer skills, or clear the filters to see all open roles."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : null}

        {!loading && !error ? (
          <div className="mt-8">
            <Pagination pagination={data?.pagination} onPageChange={changePage} />
          </div>
        ) : null}
      </div>
    </div>
  );
};
