import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, Save } from "lucide-react";
import { internshipsApi } from "../../api/internships.js";
import { getErrorMessage, getFieldErrors } from "../../api/client.js";
import { useApiQuery } from "../../hooks/useApiQuery.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { internshipFormSchema } from "../../schemas/forms.js";
import { canonicalSkill } from "../../../../shared/skills.js";
import { PageHeader } from "../../components/ui/PageHeader.jsx";
import { Card, CardBody, CardHeader } from "../../components/ui/Card.jsx";
import { Input, Select, Textarea } from "../../components/ui/Field.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { PageLoader } from "../../components/ui/Spinner.jsx";
import { SkillPicker } from "../../components/skills/SkillPicker.jsx";

export const InternshipFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const isEdit = Boolean(id);
  const [serverError, setServerError] = useState("");
  const [ownershipError, setOwnershipError] = useState(false);

  const { data, loading, error, reload } = useApiQuery(
    () => (isEdit ? internshipsApi.getById(id) : Promise.resolve(null)),
    [id],
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(internshipFormSchema),
    defaultValues: {
      title: "",
      description: "",
      city: user.city || "",
      duration: "",
      requiredSkills: [],
      status: "open",
    },
  });

  useEffect(() => {
    const internship = data?.internship;

    if (!isEdit || !internship) {
      return;
    }

    if (internship.companyId !== user.id) {
      setOwnershipError(true);
      return;
    }

    setOwnershipError(false);
    reset({
      title: internship.title,
      description: internship.description,
      city: internship.city,
      duration: internship.duration,
      requiredSkills: (internship.requiredSkills || []).map(
        (skill) => canonicalSkill(skill) || skill,
      ),
      status: internship.status,
    });
  }, [data, isEdit, user.id, reset]);

  const submitForm = async (values) => {
    setServerError("");

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      city: values.city.trim(),
      duration: values.duration.trim(),
      requiredSkills: values.requiredSkills,
      status: values.status,
    };

    try {
      if (isEdit) {
        await internshipsApi.update(id, payload);
        showToast("Internship updated successfully", "success");
      } else {
        await internshipsApi.create(payload);
        showToast("Internship published successfully", "success");
      }

      navigate("/company/internships");
    } catch (requestError) {
      const fieldErrors = getFieldErrors(requestError);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        const fieldName = field.split(".")[0];

        if (["title", "description", "city", "duration", "requiredSkills", "status"].includes(fieldName)) {
          setError(fieldName, { message });
        }
      });
      setServerError(getErrorMessage(requestError, "Unable to save this internship."));
    }
  };

  if (isEdit && loading) {
    return <PageLoader label="Loading internship" />;
  }

  if (isEdit && error) {
    return (
      <div className="space-y-4">
        <Alert type="error" title="Could not load this internship">
          {error}
        </Alert>
        <div className="flex gap-2">
          <Button variant="outline" onClick={reload}>
            Retry
          </Button>
          <Button to="/company/internships">Back to internships</Button>
        </div>
      </div>
    );
  }

  if (isEdit && ownershipError) {
    return (
      <div className="space-y-4">
        <Alert type="error" title="Not your internship">
          You can only edit internships published by your company.
        </Alert>
        <Button to="/company/internships" variant="outline">
          <ArrowLeft className="h-4 w-4" />
          Back to internships
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isEdit ? "Edit offer" : "New offer"}
        title={isEdit ? "Edit internship" : "Post an internship"}
        description={
          isEdit
            ? "Update the details students see. Changing skills or city refreshes applicant match scores."
            : "Describe the role clearly so the right students can find and match with it."
        }
        actions={
          <Button to="/company/internships" variant="outline">
            <ArrowLeft className="h-4 w-4" />
            Cancel
          </Button>
        }
      />

      {!user.companyName ? (
        <Alert type="warning" title="Add your company name first">
          Internships can only be published after your company profile has a name.{" "}
          <button
            type="button"
            onClick={() => navigate("/company/profile")}
            className="font-semibold underline underline-offset-2"
          >
            Update company profile
          </button>
        </Alert>
      ) : null}

      <Card>
        <CardHeader
          title={isEdit ? "Offer details" : "Internship details"}
          description="Required fields are marked. Skills are used for match scoring."
        />
        <CardBody>
          <form onSubmit={handleSubmit(submitForm)} className="space-y-5" noValidate>
            {serverError ? <Alert type="error">{serverError}</Alert> : null}

            <Input
              label="Title"
              placeholder="Frontend Development Intern"
              error={errors.title?.message}
              required
              {...register("title")}
            />

            <div className="grid gap-4 md:grid-cols-3">
              <Input
                label="City"
                placeholder="Rabat"
                autoComplete="address-level2"
                error={errors.city?.message}
                required
                {...register("city")}
              />
              <Input
                label="Duration"
                placeholder="6 months"
                error={errors.duration?.message}
                required
                {...register("duration")}
              />
              <Select label="Status" error={errors.status?.message} required {...register("status")}>
                <option value="open">Open for applications</option>
                <option value="closed">Closed</option>
              </Select>
            </div>

            <Controller
              control={control}
              name="requiredSkills"
              render={({ field }) => (
                <SkillPicker
                  label="Required skills"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.requiredSkills?.message}
                  hint="Choose standardized skills. Applicants are scored against this list."
                  maxSkills={30}
                  required
                />
              )}
            />

            <Textarea
              label="Description"
              rows={10}
              placeholder="Describe the mission, day-to-day work, learning outcomes, and who should apply."
              error={errors.description?.message}
              required
              {...register("description")}
            />

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <Button to="/company/internships" variant="outline">
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting} disabled={!user.companyName}>
                <Save className="h-4 w-4" />
                {isEdit ? "Save changes" : "Publish internship"}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center">
        <BriefcaseBusiness className="mx-auto h-5 w-5 text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">
          Closing an offer keeps its applicants. Reopening it makes the internship publicly visible
          again.
        </p>
      </div>
    </div>
  );
};
