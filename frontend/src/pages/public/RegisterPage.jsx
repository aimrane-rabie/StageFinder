import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Eye, EyeOff, GraduationCap, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getErrorMessage, getFieldErrors } from "../../api/client.js";
import { registerSchema } from "../../schemas/forms.js";
import { roleHome } from "../../components/layout/ProtectedRoute.jsx";
import { AuthLayout } from "../../components/layout/AuthLayout.jsx";
import { Input, Textarea } from "../../components/ui/Field.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/ui/Alert.jsx";
import { SkillPicker } from "../../components/skills/SkillPicker.jsx";

const ROLE_OPTIONS = [
  {
    value: "student",
    label: "Student",
    description: "Find internships and track applications.",
    icon: GraduationCap,
  },
  {
    value: "company",
    label: "Company",
    description: "Publish offers and manage applicants.",
    icon: Building2,
  },
];

export const RegisterPage = () => {
  const { register: createAccount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "student",
      name: "",
      email: "",
      password: "",
      city: "",
      skills: [],
      education: "",
      companyName: "",
      description: "",
    },
  });

  const role = watch("role");

  const selectRole = (nextRole) => {
    setValue("role", nextRole, { shouldValidate: true });
  };

  const submitRegistration = async (values) => {
    setServerError("");

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role,
      city: values.city.trim(),
      skills: values.role === "student" ? values.skills : [],
      education: values.role === "student" ? values.education.trim() : "",
      companyName: values.role === "company" ? values.companyName.trim() : "",
      description: values.role === "company" ? values.description.trim() : "",
    };

    try {
      const user = await createAccount(payload);
      showToast("Account created successfully", "success");
      navigate(roleHome(user.role), { replace: true });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        const fieldName = field.split(".")[0];

        if (fieldName in payload) {
          setError(fieldName, { message });
        }
      });
      setServerError(getErrorMessage(error, "Unable to create your account."));
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      description="Choose how you want to use StageFinder."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(submitRegistration)} className="space-y-4" noValidate>
        {serverError ? <Alert type="error">{serverError}</Alert> : null}
        <fieldset>
          <legend className="label">Account type</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const selected = role === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => selectRole(option.value)}
                  aria-pressed={selected}
                  className={`rounded-xl border p-3 text-left transition ${
                    selected
                      ? "border-brand-500 bg-brand-50 ring-2 ring-brand-100"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${selected ? "text-brand-600" : "text-slate-400"}`}
                  />
                  <p className="mt-2 text-sm font-semibold text-slate-900">{option.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

        <Input
          label={role === "company" ? "Contact name" : "Full name"}
          autoComplete="name"
          placeholder="Your name"
          error={errors.name?.message}
          required
          {...register("name")}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          required
          {...register("email")}
        />
        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Use at least 8 characters with a letter and a number."
            error={errors.password?.message}
            required
            className="pr-11"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-3 top-[2.35rem] rounded p-1 text-slate-400 hover:text-slate-600"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <Input
          label="City"
          autoComplete="address-level2"
          placeholder="Rabat"
          error={errors.city?.message}
          required
          {...register("city")}
        />

        {role === "student" ? (
          <>
            <Controller
              control={control}
              name="skills"
              render={({ field }) => (
                <SkillPicker
                  label="Skills"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.skills?.message}
                  hint="Choose from standardized skills. Type the first letters to see suggestions."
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
          </>
        ) : (
          <>
            <Input
              label="Company name"
              placeholder="Acme Digital"
              error={errors.companyName?.message}
              required
              {...register("companyName")}
            />
            <Textarea
              label="Company description"
              rows={4}
              placeholder="What your company does and the teams interns join."
              error={errors.description?.message}
              {...register("description")}
            />
          </>
        )}

        <Button type="submit" loading={isSubmitting} fullWidth>
          <UserPlus className="h-4 w-4" />
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
};
