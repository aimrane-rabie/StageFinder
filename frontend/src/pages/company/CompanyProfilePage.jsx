import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Plus, Save, Users } from "lucide-react";
import { authApi } from "../../api/auth.js";
import { getErrorMessage, getFieldErrors } from "../../api/client.js";
import { companyProfileSchema } from "../../schemas/forms.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { PageHeader } from "../../components/ui/PageHeader.jsx";
import { Card, CardBody, CardHeader } from "../../components/ui/Card.jsx";
import { Input, Textarea } from "../../components/ui/Field.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { Avatar } from "../../components/ui/Avatar.jsx";
import { PasswordChangeCard } from "../../components/profile/PasswordChangeCard.jsx";
import { formatDate } from "../../utils/format.js";

const valuesFromUser = (user) => ({
  name: user.name || "",
  companyName: user.companyName || "",
  city: user.city || "",
  description: user.description || "",
});

export const CompanyProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: valuesFromUser(user),
  });

  useEffect(() => {
    reset(valuesFromUser(user));
  }, [user.id, reset]);

  const submitProfile = async (values) => {
    setServerError("");

    const payload = {
      name: values.name.trim(),
      companyName: values.companyName.trim(),
      city: values.city.trim(),
      description: values.description.trim(),
    };

    try {
      const updated = await authApi.updateProfile(payload);
      updateUser(updated);
      reset(valuesFromUser(updated));
      showToast("Company profile updated successfully", "success");
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        if (field in payload) {
          setError(field, { message });
        }
      });
      setServerError(getErrorMessage(error, "Unable to update your company profile."));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Company profile"
        description="Students see this information on your internships and applications."
        actions={
          <Button to="/company/internships/new">
            <Plus className="h-4 w-4" />
            Post internship
          </Button>
        }
      />

      {!user.companyName ? (
        <Alert type="warning" title="Company name required">
          You need a company name before publishing internships. Add it below to unlock posting.
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              title="Company details"
              description="Keep the contact name and company description up to date."
            />
            <CardBody>
              <div className="mb-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <Avatar name={user.companyName || user.name} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user.companyName || user.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Company since {formatDate(user.createdAt)}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit(submitProfile)} className="space-y-4" noValidate>
                {serverError ? <Alert type="error">{serverError}</Alert> : null}
                <Input
                  label="Contact name"
                  autoComplete="name"
                  hint="The person students can address in messages."
                  error={errors.name?.message}
                  required
                  {...register("name")}
                />
                <Input
                  label="Company name"
                  placeholder="Acme Digital"
                  error={errors.companyName?.message}
                  required
                  {...register("companyName")}
                />
                <Input
                  label="City"
                  autoComplete="address-level2"
                  error={errors.city?.message}
                  required
                  {...register("city")}
                />
                <Textarea
                  label="Company description"
                  rows={8}
                  placeholder="What your company does, the teams interns join, and what makes the experience valuable."
                  error={errors.description?.message}
                  {...register("description")}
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
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Why this matters" />
            <CardBody>
              <ul className="space-y-4 text-sm text-slate-600">
                <li className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Building2 className="h-4 w-4" />
                  </span>
                  <span>
                    A clear company name and description help students understand the opportunity
                    before applying.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Users className="h-4 w-4" />
                  </span>
                  <span>
                    Applicants see your city and description alongside their application, building
                    trust in the process.
                  </span>
                </li>
              </ul>
              <Button to="/company/internships" variant="outline" fullWidth className="mt-5">
                Manage internships
              </Button>
            </CardBody>
          </Card>

          <PasswordChangeCard />
        </div>
      </div>
    </div>
  );
};
