import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, Search, Users, X } from "lucide-react";
import { applicationsApi } from "../../api/applications.js";
import { internshipsApi } from "../../api/internships.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { APPLICATION_STATUSES, getStatusMeta } from "../../utils/constants.js";
import { formatDate } from "../../utils/format.js";
import { PageHeader } from "../../components/ui/PageHeader.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import { Select } from "../../components/ui/Field.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { Avatar } from "../../components/ui/Avatar.jsx";
import { StatusBadge } from "../../components/ui/StatusBadge.jsx";
import { ProgressBar } from "../../components/ui/ProgressBar.jsx";
import { DataTable } from "../../components/ui/DataTable.jsx";
import { Pagination } from "../../components/ui/Pagination.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";
import { ResumeDownloadButton } from "../../components/resume/ResumeDownloadButton.jsx";

export const ApplicantsPage = () => {
  const { internshipId } = useParams();
  const navigate = useNavigate();
  const isScoped = Boolean(internshipId);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    status: "all",
    sort: "newest",
    internshipId: internshipId || "all",
  });
  const [applied, setApplied] = useState({
    status: "all",
    sort: "newest",
    internshipId: internshipId || "all",
  });

  useEffect(() => {
    setFilters((current) => ({ ...current, internshipId: internshipId || "all" }));
    setApplied((current) => ({ ...current, internshipId: internshipId || "all" }));
    setPage(1);
  }, [internshipId]);

  const { data: internshipsData } = useApiQuery(
    () =>
      isScoped
        ? Promise.resolve(null)
        : internshipsApi.mine({ limit: 50, status: "all", sort: "newest" }),
    [isScoped],
  );

  const { data, loading, error, reload } = useApiQuery(
    () => {
      const params = {
        page,
        limit: 10,
        status: applied.status === "all" ? undefined : applied.status,
        sort: applied.sort,
      };

      if (isScoped) {
        return applicationsApi.forInternship(internshipId, params);
      }

      return applicationsApi.company({
        ...params,
        internshipId: applied.internshipId === "all" ? undefined : applied.internshipId,
      });
    },
    [isScoped, internshipId, page, applied.status, applied.sort, applied.internshipId],
  );

  const columns = useMemo(() => {
    const baseColumns = [
      {
        id: "applicant",
        accessorFn: (row) => row.student?.name || "",
        header: "Applicant",
        enableSorting: false,
        cell: ({ row }) => {
          const student = row.original.student;

          return (
            <div className="flex items-center gap-3">
              <Avatar name={student?.name || "Student"} size="sm" />
              <div className="min-w-0">
                <Link
                  to={`/company/applications/${row.original.id}`}
                  className="font-semibold text-slate-900 hover:text-brand-700"
                >
                  {student?.name || "Student"}
                </Link>
                <p className="truncate text-xs text-slate-500">
                  {student?.email || "No email"}
                  {student?.city ? ` · ${student.city}` : ""}
                </p>
              </div>
            </div>
          );
        },
      },
    ];

    if (!isScoped) {
      baseColumns.push({
        id: "internship",
        accessorFn: (row) => row.internship?.title || "",
        header: "Internship",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="text-sm text-slate-600">
            {row.original.internship?.title || "Internship removed"}
          </span>
        ),
      });
    }

    baseColumns.push(
      {
        id: "status",
        accessorFn: (row) => row.status,
        header: "Status",
        enableSorting: false,
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "score",
        accessorFn: (row) => row.score,
        header: "Match",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="w-24">
            <p className="text-xs font-medium text-slate-600">{row.original.score}%</p>
            <ProgressBar value={row.original.score} className="mt-1" />
          </div>
        ),
      },
      {
        id: "createdAt",
        accessorFn: (row) => row.createdAt,
        header: "Applied",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="text-sm text-slate-600">{formatDate(row.original.createdAt)}</span>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            {row.original.resume ? (
              <ResumeDownloadButton
                resume={row.original.resume}
                loadFile={() => applicationsApi.downloadResume(row.original.id)}
              />
            ) : null}
            <Link
              to={`/company/applications/${row.original.id}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              <Eye className="h-4 w-4" />
              Review
            </Link>
          </div>
        ),
      },
    );

    return baseColumns;
  }, [isScoped]);

  const applyFilters = (event) => {
    event.preventDefault();
    setPage(1);
    setApplied({ ...filters });
  };

  const clearFilters = () => {
    const cleared = { status: "all", sort: "newest", internshipId: internshipId || "all" };
    setFilters(cleared);
    setApplied(cleared);
    setPage(1);
  };

  const statusCounts = data?.statusCounts || {};
  const totalApplications = Object.values(statusCounts).reduce(
    (total, count) => total + count,
    0,
  );
  const hasFilters =
    filters.status !== "all" ||
    filters.sort !== "newest" ||
    (!isScoped && filters.internshipId !== "all");
  const internshipOptions = internshipsData?.internships || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Applicants"
        title={isScoped && data?.internship ? data.internship.title : "Applicant pipeline"}
        description={
          isScoped && data?.internship
            ? `${data.internship.city} · ${data.internship.duration} · review every candidate for this offer.`
            : "Review candidates across all your internships, with match scores and full profiles."
        }
        actions={
          isScoped ? (
            <Button to="/company/internships" variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to internships
            </Button>
          ) : (
            <Button to="/company/internships" variant="outline">
              Manage internships
            </Button>
          )
        }
      />

      <div className="flex flex-wrap gap-2">
        {APPLICATION_STATUSES.map((item) => {
          const meta = getStatusMeta(item);

          return (
            <span
              key={item}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${meta.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
              {meta.label}
              <span className="font-semibold">{statusCounts[item] || 0}</span>
            </span>
          );
        })}
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
          Total {totalApplications}
        </span>
      </div>

      <Card className="p-4 sm:p-5">
        <form onSubmit={applyFilters} className="flex flex-col gap-3 lg:flex-row lg:items-end">
          {!isScoped ? (
            <div className="flex-1">
              <Select
                label="Internship"
                value={filters.internshipId}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, internshipId: event.target.value }))
                }
              >
                <option value="all">All internships</option>
                {internshipOptions.map((internship) => (
                  <option key={internship.id} value={internship.id}>
                    {internship.title}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}
          <div className={isScoped ? "flex-1" : "lg:w-44"}>
            <Select
              label="Status"
              value={filters.status}
              onChange={(event) =>
                setFilters((current) => ({ ...current, status: event.target.value }))
              }
            >
              <option value="all">All statuses</option>
              {APPLICATION_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {getStatusMeta(item).label}
                </option>
              ))}
            </Select>
          </div>
          <div className="lg:w-44">
            <Select
              label="Sort"
              value={filters.sort}
              onChange={(event) =>
                setFilters((current) => ({ ...current, sort: event.target.value }))
              }
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="score">Highest match</option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit">
              <Search className="h-4 w-4" />
              Apply
            </Button>
            {hasFilters ? (
              <Button type="button" variant="ghost" onClick={clearFilters}>
                <X className="h-4 w-4" />
                Clear
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      {error ? (
        <Alert type="error" title="Could not load applicants">
          {error}
          <button type="button" onClick={reload} className="ml-2 font-semibold underline">
            Retry
          </button>
        </Alert>
      ) : null}

      <Card className="overflow-hidden">
        {loading && !data ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={data?.applications || []}
            emptyMessage={
              hasFilters
                ? "No applicants match these filters."
                : "No applications have been submitted yet."
            }
            pageSize={10}
            onRowClick={(application) => navigate(`/company/applications/${application.id}`)}
          />
        )}

        <div className="px-5 pb-5">
          <Pagination pagination={data?.pagination} onPageChange={setPage} />
        </div>
      </Card>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center">
        <Users className="mx-auto h-5 w-5 text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">
          Open an applicant to see their full profile, cover letter, match analysis, and to update
          their status.
        </p>
      </div>
    </div>
  );
};
