import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

type VerificationStatus = "success" | "failed" | "invalid";

const EmailVerification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  // Read-only access to auth state; never modified here.
  const { user } = useAuth();

  const statusParam = searchParams.get("status");
  const status: VerificationStatus =
    statusParam === "success"
      ? "success"
      : statusParam === "failed"
        ? "failed"
        : "invalid";

  // "Go to login" sends logged-in users straight to their home area.
  const handleGoToLogin = () => {
    if (user) {
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
      return;
    }
    navigate("/login");
  };

  const config = {
    success: {
      icon: <CheckCircle2 className="h-12 w-12 text-green-500" />,
      title: "Email verified",
      description: "Your email has been verified. You can now log in.",
      primaryLabel: "Go to login",
      primaryAction: handleGoToLogin,
      secondaryLabel: null as string | null,
      secondaryAction: null as (() => void) | null,
    },
    failed: {
      icon: <XCircle className="h-12 w-12 text-destructive" />,
      title: "Verification failed",
      description: "This link is invalid or has expired.",
      primaryLabel: "Go to login",
      primaryAction: handleGoToLogin,
      secondaryLabel: "Back to home",
      secondaryAction: () => navigate("/"),
    },
    invalid: {
      icon: <HelpCircle className="h-12 w-12 text-muted-foreground" />,
      title: "Invalid verification link",
      description: "The verification link is missing or malformed.",
      primaryLabel: "Back to home",
      primaryAction: () => navigate("/"),
      secondaryLabel: null as string | null,
      secondaryAction: null as (() => void) | null,
    },
  }[status];

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="items-center">
          {config.icon}
          <CardTitle className="mt-4">{config.title}</CardTitle>
          <CardDescription>{config.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button className="w-full" onClick={config.primaryAction}>
            {config.primaryLabel}
          </Button>
          {config.secondaryLabel && config.secondaryAction && (
            <Button
              variant="outline"
              className="w-full"
              onClick={config.secondaryAction}
            >
              {config.secondaryLabel}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailVerification;
