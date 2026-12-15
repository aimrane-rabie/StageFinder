import { useState } from "react";
import { Download, Eye, FileText } from "lucide-react";
import { getErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { formatDate, formatFileSize } from "../../utils/format.js";
import { downloadBlob } from "../../utils/files.js";
import { Button } from "../ui/Button.jsx";
import { ResumeViewer } from "./ResumeViewer.jsx";

export const ResumeAttachment = ({ resume, loadFile, title = "Resume", className = "" }) => {
  const { showToast } = useToast();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!resume) {
    return null;
  }

  const download = async () => {
    setDownloading(true);

    try {
      const blob = await loadFile();
      downloadBlob(blob, resume.originalName || "resume.pdf");
    } catch (error) {
      showToast(getErrorMessage(error, "Unable to download the resume."), "error");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className={`rounded-xl border border-slate-200 bg-slate-50 p-3 ${className}`}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 ring-1 ring-slate-200">
          <FileText className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">
            {resume.originalName || "resume.pdf"}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {formatFileSize(resume.size)}
            {resume.uploadedAt ? ` · ${formatDate(resume.uploadedAt)}` : ""}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setViewerOpen(true)}>
          <Eye className="h-4 w-4" />
          Preview
        </Button>
        <Button size="sm" variant="outline" onClick={download} loading={downloading}>
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>
      <ResumeViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        loadFile={loadFile}
        title={`${title} preview`}
      />
    </div>
  );
};
