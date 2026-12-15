import { useState } from "react";
import { Download } from "lucide-react";
import { getErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { downloadBlob } from "../../utils/files.js";
import { Spinner } from "../ui/Spinner.jsx";

export const ResumeDownloadButton = ({ resume, loadFile, className = "" }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!resume) {
    return null;
  }

  const download = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setLoading(true);

    try {
      const blob = await loadFile();
      downloadBlob(blob, resume.originalName || "resume.pdf");
    } catch (error) {
      showToast(getErrorMessage(error, "Unable to download the resume."), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={download}
      disabled={loading}
      className={`inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-700 disabled:text-slate-400 ${className}`}
    >
      {loading ? <Spinner size="sm" /> : <Download className="h-4 w-4" />}
      CV
    </button>
  );
};
