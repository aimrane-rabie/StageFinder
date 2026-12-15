import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Compass, FileText, GraduationCap, Save, Sparkles, UserRound } from "lucide-react";
import { authApi } from "../../api/auth.js";
import { getErrorMessage, getFieldErrors } from "../../api/client.js";
import { studentProfileSchema } from "../../schemas/forms.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { PageHeader } from "../../components/ui/PageHeader.jsx";
import { Card, CardBody, CardHeader } from "../../components/ui/Card.jsx";
import { Input, Textarea } from "../../components/ui/Field.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { Avatar } from "../../components/ui/Avatar.jsx";
import { ProgressBar } from "../../components/ui/ProgressBar.jsx";
import { SkillTags } from "../../components/ui/SkillTags.jsx";
import { SkillPicker } from "../../components/skills/SkillPicker.jsx";
import { PasswordChangeCard } from "../../components/profile/PasswordChangeCard.jsx";
import { ResumeUploadCard } from "../../components/profile/ResumeUploadCard.jsx";
import { canonicalSkill } from "../../../../shared/skills.js";
import { formatDate } from "../../utils/format.js";

const valuesFromUser = (user) => ({
  name: user.name || "",
  city: user.city || "",
  skills: (user.skills || []).map((skill) => canonicalSkill(skill) || skill),
  education: user.education || "",
  cv: user.cv || "",
});

const completionOf = (user) => {
  let score = 0;

  if (user.name) score += 15;
  if (user.city) score += 10;
  score += Math.min((user.skills || []).length / 3, 1) * 30;
  if (user.education) score += 20;
  if (user.resume || user.cv) score += 25;

  return Math.round(score);
};

export const StudentProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState("");
  const completion = completionOf(user);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentProfileSchema),
    defaultValues: valuesFromUser(user),
  });

  useEffect(() => {
    reset(valuesFromUser(user));
  }, [user.id, reset]);

  const submitProfile = async (values) => {
    setServerError("");

    const payload = {
      name: values.name.trim(),
      city: values.city.trim(),
      skills: values.skills,
      education: values.education.trim(),
      cv: values.cv.trim(),
    };

    try {
      const updated = await authApi.updateProfile(payload);
      updateUser(updated);
      reset(valuesFromUser(updated));
      showToast("Profile updated successfully", "success");
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        const fieldName = field.split(".")[0];

        if (fieldName in payload) {
          setError(fieldName, { message });
        }
      });
      setServerError(getErrorMessage(error, "Unable to update your profile."));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="Keep your skills, city, and education current so match scores stay accurate."
        actions={
          <Button to="/internships" variant="outline">
            <Compass className="h-4 w-4" />
            Browse internships
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              title="Profile details"
              description="This information is shared with companies when you apply."
            />
            <CardBody>
              <div className="mb-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <Avatar name={user.name} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Student since {formatDate(user.createdAt)}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit(submitProfile)} className="space-y-4" noValidate>
                {serverError ? <Alert type="error">{serverError}</Alert> : null}
                <Input
                  label="Full name"
                  autoComplete="name"
                  error={errors.name?.message}
                  required
                  {...register("name")}
                />
                <Input
                  label="City"
                  autoComplete="address-level2"
                  error={errors.city?.message}
                  required
                  {...register("city")}
                />
                <Controller
                  control={control}
                  name="skills"
                  render={({ field }) => (
                    <SkillPicker
                      label="Skills"
                      value={field.value}
                      onChange={field.onChange}
                      error={errors.skills?.message}
                      hint="Choose standardized skills from the catalog. Matched skills increase your score."
                      maxSkills={30}
                    />
                  )}
                />
                <Input
                  label="Education"
                  placeholder="Computer Science student"
                  error={errors.education?.message}
                  {...register("education")}
                />
                <Textarea
                  label="CV summary (optional)"
                  rows={5}
                  placeholder="Summarize your experience, projects, and what you are looking for."
                  hint="Shown to companies alongside your resume. Used on its own if you have not uploaded a file."
                  error={errors.cv?.message}
                  {...register("cv")}
                />
                <div className="flex justify-end">
                  <Button type="submit" loading={isSubmitting}>
                    <Save className="h-4 w-4" />
                    Save changes
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>

          <ResumeUploadCard />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Profile completion" />
            <CardBody>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-slate-900">{completion}%</p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <UserRound className="h-5 w-5" />
                </span>
              </div>
              <ProgressBar value={completion} className="mt-3" />
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-slate-400" />
                  {user.education ? "Education added" : "Add your education"}
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-slate-400" />
                  {(user.skills || []).length} skills on your profile
                </li>
                <li className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-slate-400" />
                  {user.resume
                    ? "Resume attached"
                    : user.cv
                      ? "CV summary added"
                      : "Upload your resume"}
                </li>
              </ul>
              <div className="mt-4">
                <SkillTags skills={user.skills} limit={8} variant="brand" />
              </div>
            </CardBody>
          </Card>

          <PasswordChangeCard />
        </div>
      </div>
    </div>
  );
};
