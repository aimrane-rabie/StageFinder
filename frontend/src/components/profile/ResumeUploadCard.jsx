import { useRef, useState } from "react";
import { FileText, RefreshCw, Trash2, Upload } from "lucide-react";
import { authApi } from "../../api/auth.js";
import { getErrorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { Alert } from "../ui/Alert.jsx";
import { Button } from "../ui/Button.jsx";
import { Card, CardBody, CardHeader } from "../ui/Card.jsx";
import { ConfirmDialog } from "../ui/Modal.jsx";
import { ProgressBar } from "../ui/ProgressBar.jsx";
import { ResumeAttachment } from "../resume/ResumeAttachment.jsx";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export const ResumeUploadCard = () => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const resume = user?.resume || null;

  const pickFile = () => {
    inputRef.current?.click();
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setError("");

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file. Other formats are not supported.");
      return;
    }

    if (file.size > MAX_RESUME_BYTES) {
      setError("Resume must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const updated = await authApi.uploadResume(file, setProgress);
      updateUser(updated);
      showToast(resume ? "Resume replaced successfully" : "Resume uploaded successfully", "success");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to upload your resume."));
    } finally {
      setUploading(false);
      setProgress(null);
    }
  };

  const removeResume = async () => {
    setDeleting(true);

    try {
      const updated = await authApi.deleteResume();
      updateUser(updated);
      setConfirmOpen(false);
      showToast("Resume removed", "success");
    } catch (requestError) {
      showToast(getErrorMessage(requestError, "Unable to remove your resume."), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Resume"
        description="Companies receive a copy of this file with every application you submit."
      />
      <CardBody className="space-y-4">
        {error ? <Alert type="error">{error}</Alert> : null}

        {resume ? (
          <>
            <ResumeAttachment resume={resume} loadFile={authApi.downloadResume} />
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={pickFile}
                loading={uploading}
                disabled={deleting}
              >
                <RefreshCw className="h-4 w-4" />
                Replace resume
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmOpen(true)}
                disabled={uploading || deleting}
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </Button>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-900">No resume uploaded yet</p>
            <p className="mt-1 text-xs text-slate-500">
              PDF only, up to 5 MB. You can replace it at any time.
            </p>
            <Button className="mt-4" onClick={pickFile} loading={uploading}>
              <Upload className="h-4 w-4" />
              Upload resume
            </Button>
          </div>
        )}

        {uploading && progress !== null ? (
          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
              <span>Uploading…</span>
              <span>{progress}%</span>
            </div>
            <ProgressBar value={progress} />
          </div>
        ) : null}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={handleFile}
        />
      </CardBody>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={removeResume}
        loading={deleting}
        title="Remove resume?"
        message="Applications you already submitted keep the copy you sent. New applications will need a resume or a CV summary."
        confirmLabel="Remove resume"
      />
    </Card>
  );
};
