import { useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../../api/client.js";
import { Alert } from "../ui/Alert.jsx";
import { Modal } from "../ui/Modal.jsx";
import { PageLoader } from "../ui/Spinner.jsx";

export const ResumeViewer = ({ open, onClose, loadFile, title = "Resume preview" }) => {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const loadRef = useRef(loadFile);

  useEffect(() => {
    loadRef.current = loadFile;
  }, [loadFile]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;
    let objectUrl = "";

    setUrl("");
    setError("");
    setLoading(true);

    Promise.resolve()
      .then(() => loadRef.current())
      .then((blob) => {
        if (!active) {
          return;
        }

        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError, "Unable to load the resume."));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title={title} size="xl">
      <div className="space-y-3">
        {error ? <Alert type="error">{error}</Alert> : null}
        {loading ? <PageLoader label="Loading resume" /> : null}
        {url ? (
          <iframe
            title={title}
            src={url}
            className="h-[65vh] w-full rounded-lg border border-slate-200 bg-white"
          />
        ) : null}
      </div>
    </Modal>
  );
};
