import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { authApi } from "../../api/auth.js";
import { getErrorMessage, getFieldErrors } from "../../api/client.js";
import { changePasswordSchema } from "../../schemas/forms.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { Card, CardBody, CardHeader } from "../ui/Card.jsx";
import { Input } from "../ui/Field.jsx";
import { Button } from "../ui/Button.jsx";
import { Alert } from "../ui/Alert.jsx";

export const PasswordChangeCard = () => {
  const { replaceToken } = useAuth();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const submitPassword = async (values) => {
    setServerError("");

    try {
      const result = await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      replaceToken(result.token);
      reset();
      showToast("Password changed successfully", "success");
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        if (field === "currentPassword" || field === "newPassword") {
          setError(field, { message });
        }
      });
      setServerError(getErrorMessage(error, "Unable to change your password."));
    }
  };

  return (
    <Card>
      <CardHeader
        title="Password"
        description="Choose a strong password you do not use elsewhere."
      />
      <CardBody>
        <form onSubmit={handleSubmit(submitPassword)} className="space-y-4" noValidate>
          {serverError ? <Alert type="error">{serverError}</Alert> : null}
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            required
            {...register("currentPassword")}
          />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters with a letter and a number."
            error={errors.newPassword?.message}
            required
            {...register("newPassword")}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            required
            {...register("confirmPassword")}
          />
          <Button type="submit" variant="outline" loading={isSubmitting} fullWidth>
            <KeyRound className="h-4 w-4" />
            Update password
          </Button>
        </form>
      </CardBody>
    </Card>
  );
};
