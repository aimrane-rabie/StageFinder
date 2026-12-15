export const serializeResume = (resume) => {
  if (!resume || !resume.key) {
    return null;
  }

  return {
    originalName: resume.originalName,
    size: resume.size,
    uploadedAt: resume.uploadedAt,
  };
};
