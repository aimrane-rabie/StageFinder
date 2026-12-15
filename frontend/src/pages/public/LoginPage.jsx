import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getErrorMessage } from "../../api/client.js";
import { loginSchema } from "../../schemas/forms.js";
import { roleHome } from "../../components/layout/ProtectedRoute.jsx";
import { AuthLayout } from "../../components/layout/AuthLayout.jsx";
import { Input } from "../../components/ui/Field.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Alert } from "../../components/ui/Alert.jsx";

export const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const submitLogin = async (values) => {
    setServerError("");

    try {
      const user = await login(values);
      showToast("Welcome back", "success");
      navigate(location.state?.from || roleHome(user.role), { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error, "Unable to log in with these credentials."));
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Log in to manage your applications, offers, and messages."
      footer={
        <>
          New to StageFinder?{" "}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(submitLogin)} className="space-y-4" noValidate>
        {serverError ? <Alert type="error">{serverError}</Alert> : null}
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
            autoComplete="current-password"
            placeholder="Your password"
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
        <Button type="submit" loading={isSubmitting} fullWidth>
          <LogIn className="h-4 w-4" />
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
};
