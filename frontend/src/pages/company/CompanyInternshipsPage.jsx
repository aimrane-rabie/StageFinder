import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { internshipsApi } from "../../api/internships.js";
import { getErrorMessage } from "../../api/client.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { useToast } from "../../context/ToastContext.jsx";
import { formatDate } from "../../utils/format.js";
import { PageHeader } from "../../components/ui/PageHeader.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import { Input, Select } from "../../components/ui/Field.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { DataTable } from "../../components/ui/DataTable.jsx";
import { Pagination } from "../../components/ui/Pagination.jsx";
import { ConfirmDialog } from "../../components/ui/Modal.jsx";
import { Skeleton } from "../../components/ui/Spinner.jsx";

const EMPTY_FILTERS = { search: "", status: "all", sort: "newest" };

export const CompanyInternshipsPage = () => {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, error, reload } = useApiQuery(
    () =>
      internshipsApi.mine({
        page,
        limit: 10,
        search: applied.search,
        status: applied.status,
        sort: applied.sort,
      }),
    [page, applied.search, applied.status, applied.sort],
  );

  const columns = useMemo(
    () => [
      {
        id: "title",
        accessorFn: (row) => row.title,
        header: "Internship",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="min-w-0">
            <Link
              to={`/internships/${row.original.id}`}
              className="font-semibold text-slate-900 hover:text-brand-700"
            >
              {row.original.title}
            </Link>
            <p className="mt-0.5 text-xs text-slate-500">
              {row.original.city} · {row.original.duration}
            </p>
          </div>
        ),
      },
      {
        id: "status",
        accessorFn: (row) => row.status,
        header: "Status",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant={row.original.status === "open" ? "success" : "neutral"}>
            {row.original.status === "open" ? "Open" : "Closed"}
          </Badge>
        ),
      },
      {
        id: "applications",
        accessorFn: (row) => row.applicationCount || 0,
        header: "Applicants",
        enableSorting: false,
        cell: ({ row }) => (
          <Link
            to={`/company/internships/${row.original.id}/applicants`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            <Users className="h-4 w-4" />
            {row.original.applicationCount || 0}
          </Link>
        ),
      },
      {
        id: "createdAt",
        accessorFn: (row) => row.createdAt,
        header: "Posted",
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
          <div className="flex items-center justify-end gap-1">
            <Link
              to={`/company/internships/${row.original.id}/edit`}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label={`Edit ${row.original.title}`}
              title="Edit internship"
            >
              <Pencil className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setDeleteTarget(row.original)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              aria-label={`Delete ${row.original.title}`}
              title="Delete internship"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const applyFilters = (event) => {
    event.preventDefault();
    setPage(1);
    setApplied({ ...filters, search: filters.search.trim() });
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setPage(1);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    setDeleting(true);

    try {
      await internshipsApi.remove(deleteTarget.id);
      showToast("Internship deleted successfully", "success");
      setDeleteTarget(null);

      if ((data?.internships?.length || 0) === 1 && page > 1) {
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (requestError) {
      showToast(getErrorMessage(requestError), "error");
    } finally {
      setDeleting(false);
    }
  };

  const summary = data?.summary || { total: 0, open: 0, closed: 0, applications: 0 };
  const hasFilters =
    filters.search || filters.status !== "all" || filters.sort !== "newest";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Internships"
        title="Manage internships"
        description="Publish offers, update details, close applications, and open the applicant pipeline."
        actions={
          <Button to="/company/internships/new">
            <Plus className="h-4 w-4" />
            Post internship
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total offers", value: summary.total },
          { label: "Open", value: summary.open },
          { label: "Closed", value: summary.closed },
          { label: "Applicants", value: summary.applications },
        ].map((item) => (
          <div key={item.label} className="card px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {item.label}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      <Card className="p-4 sm:p-5">
        <form onSubmit={applyFilters} className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex-1">
            <Input
              label="Search"
              placeholder="Title or description"
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({ ...current, search: event.target.value }))
              }
            />
          </div>
          <div className="lg:w-44">
            <Select
              label="Status"
              value={filters.status}
              onChange={(event) =>
                setFilters((current) => ({ ...current, status: event.target.value }))
              }
            >
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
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
              <option value="title">Title A-Z</option>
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
        <Alert type="error" title="Could not load internships">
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
            data={data?.internships || []}
            emptyMessage={
              hasFilters
                ? "No internships match these filters."
                : "You have not posted an internship yet."
            }
            pageSize={10}
          />
        )}

        <div className="px-5 pb-5">
          <Pagination pagination={data?.pagination} onPageChange={setPage} />
        </div>
      </Card>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center">
        <BriefcaseBusiness className="mx-auto h-5 w-5 text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">
          Closing an internship hides it from public search but keeps existing applications available
          for review.
        </p>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete internship"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.title}"? Its applications will also be removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete internship"
        loading={deleting}
      />
    </div>
  );
};
