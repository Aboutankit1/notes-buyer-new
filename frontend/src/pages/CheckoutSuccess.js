import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { BookOpen, CheckCircle2, Loader2, XCircle } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("loading");
  const [paymentData, setPaymentData] = useState(null);
  const { user, getAuthHeader, isLoading } = useAuth();
  const navigate = useNavigate();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    // Wait for auth to load first
    if (isLoading) return;

    if (!sessionId) {
      navigate("/courses");
      return;
    }

    if (!user) {
      // Store the session ID and redirect to login
      localStorage.setItem("pendingCheckoutSession", sessionId);
      navigate("/login");
      return;
    }

    pollPaymentStatus(0);
  }, [sessionId, user, isLoading, navigate]);

  const pollPaymentStatus = async (attempts) => {
    const maxAttempts = 10;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      setStatus("timeout");
      return;
    }

    try {
      const response = await axios.get(`${API}/checkout/status/${sessionId}`, {
        headers: getAuthHeader(),
      });

      setPaymentData(response.data);

      if (response.data.payment_status === "paid") {
        setStatus("success");
        toast.success("Payment successful!");
        localStorage.removeItem("pendingCheckoutSession");
        return;
      } else if (
        response.data.status === "expired" ||
        response.data.payment_status === "unpaid"
      ) {
        setStatus("expired");
        return;
      }

      // Still processing
      setTimeout(() => pollPaymentStatus(attempts + 1), pollInterval);
    } catch (error) {
      console.error("Status check failed:", error);
      if (error.response?.status === 401) {
        navigate("/login");
      } else {
        setStatus("error");
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <Link to="/" className="flex items-center gap-2 mb-12">
        <BookOpen className="w-8 h-8 text-primary" />
        <span
          className="text-xl font-semibold"
          style={{ fontFamily: "Playfair Display, serif" }}
        >
          NoteMarket
        </span>
      </Link>

      <div className="max-w-md w-full text-center animate-fade-in">
        {status === "loading" || status === "processing" ? (
          <>
            <Loader2 className="w-16 h-16 text-primary mx-auto mb-6 animate-spin" />
            <h1 className="text-3xl font-medium mb-3">Processing Payment</h1>
            <p className="text-muted-foreground mb-6">
              Please wait while we confirm your payment...
            </p>
          </>
        ) : status === "success" ? (
          <>
            <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl font-medium mb-3">Payment Successful!</h1>
            <p className="text-muted-foreground mb-8">
              Thank you for your purchase. You now have full access to the
              course.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/dashboard">
                <Button
                  className="w-full sm:w-auto"
                  data-testid="success-dashboard-btn"
                >
                  Go to Dashboard
                </Button>
              </Link>
              <Link to="/courses">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  data-testid="success-courses-btn"
                >
                  Browse More Courses
                </Button>
              </Link>
            </div>
          </>
        ) : status === "expired" ? (
          <>
            <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-destructive" />
            </div>
            <h1 className="text-3xl font-medium mb-3">Session Expired</h1>
            <p className="text-muted-foreground mb-8">
              Your payment session has expired. Please try again.
            </p>
            <Link to="/courses">
              <Button data-testid="expired-courses-btn">Browse Courses</Button>
            </Link>
          </>
        ) : (
          <>
            <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-destructive" />
            </div>
            <h1 className="text-3xl font-medium mb-3">Something Went Wrong</h1>
            <p className="text-muted-foreground mb-8">
              We couldn't verify your payment. Please contact support if you
              were charged.
            </p>
            <Link to="/courses">
              <Button data-testid="error-courses-btn">Back to Courses</Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
