import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, FileText } from "lucide-react";
import { applicationsApi } from "../../api/applications.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { APPLICATION_STATUSES, getStatusMeta } from "../../utils/constants.js";
import { formatDate } from "../../utils/format.js";
import { PageHeader } from "../../components/ui/PageHeader.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { Select } from "../../components/ui/Field.jsx";
import { StatusBadge } from "../../components/ui/StatusBadge.jsx";
import { ProgressBar } from "../../components/ui/ProgressBar.jsx";
import { DataTable } from "../../components/ui/DataTable.jsx";
import { Pagination } from "../../components/ui/Pagination.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";

export const MyApplicationsPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const { data, loading, error, reload } = useApiQuery(
    () =>
      applicationsApi.mine({
        page,
        limit: 10,
        status: status === "all" ? undefined : status,
        sort,
      }),
    [page, status, sort],
  );

  const columns = useMemo(
    () => [
      {
        id: "role",
        accessorFn: (row) => row.internship?.title || "",
        header: "Internship",
        enableSorting: false,
        cell: ({ row }) => {
          const application = row.original;
          const internship = application.internship;

          return (
            <div className="min-w-0">
              <Link
                to={`/student/applications/${application.id}`}
                className="font-semibold text-slate-900 hover:text-brand-700"
              >
                {internship?.title || "Internship removed"}
              </Link>
              <p className="mt-0.5 text-xs text-slate-500">
                {internship?.company?.companyName || internship?.company?.name || "Company"}
                {internship?.city ? ` · ${internship.city}` : ""}
              </p>
            </div>
          );
        },
      },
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
          <div className="w-28">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>{row.original.score}%</span>
            </div>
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
          <Link
            to={`/student/applications/${row.original.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            <Eye className="h-4 w-4" />
            View
          </Link>
        ),
      },
    ],
    [],
  );

  const statusCounts = data?.statusCounts || {};
  const totalApplications = Object.values(statusCounts).reduce(
    (total, count) => total + count,
    0,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Applications"
        title="My applications"
        description="Follow every application from sent to decision, with the match score companies see."
        actions={
          <Button to="/internships">
            Browse internships
            <ArrowRight className="h-4 w-4" />
          </Button>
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

      {error ? (
        <Alert type="error" title="Could not load your applications">
          {error}
          <button type="button" onClick={reload} className="ml-2 font-semibold underline">
            Retry
          </button>
        </Alert>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Application history</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {data?.pagination?.total || 0} total applications
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="sm:w-44"
            >
              <option value="all">All statuses</option>
              {APPLICATION_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {getStatusMeta(item).label}
                </option>
              ))}
            </Select>
            <Select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              aria-label="Sort applications"
              className="sm:w-44"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="score">Highest match</option>
            </Select>
          </div>
        </div>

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
            emptyMessage="No applications match this filter yet."
            pageSize={10}
            onRowClick={(application) => navigate(`/student/applications/${application.id}`)}
          />
        )}

        <div className="px-5 pb-5">
          <Pagination pagination={data?.pagination} onPageChange={setPage} />
        </div>
      </Card>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center">
        <FileText className="mx-auto h-5 w-5 text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">
          Each application includes a transparent match breakdown. Open one to see matched skills,
          missing skills, and your cover letter.
        </p>
      </div>
    </div>
  );
};
