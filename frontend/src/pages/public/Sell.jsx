import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Lock } from "lucide-react";
import { DirectContactStrip } from "../../components/common/ContactLinks";
import DocumentUploader from "../../components/forms/DocumentUploader";
import SellPropertyForm from "../../components/forms/SellPropertyForm";
import PageHeroBanner from "../../components/website/PageHeroBanner";
import useAuth from "../../hooks/useAuth";
import { getPublicCategories } from "../../services/categoryService";

export default function Sell() {
  const { isAuthenticated, isAdmin, openAuthModal } = useAuth();
  const [categories, setCategories] = useState([]);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  useEffect(() => {
    document.title = "Sell Your Property | Coxora Estates";
    getPublicCategories().then(setCategories).catch(() => {});
  }, []);

  return (
    <div>
      <PageHeroBanner
        eyebrow="Direct Seller Intake"
        title="Sell Your Property Directly With Coxora Estates"
        subtitle="Submit your property details and ownership documents for inspection, valuation, and curated publication—with zero third-party brokers."
        backgroundImage="/images/backgrounds/bg-sell-architecture.webp"
      />

      <div className="cx-container max-w-4xl py-12 sm:py-16">
        {!isAuthenticated ? (
          <div className="rounded-2xl border border-gold/50 bg-white p-8 text-center shadow-luxury">
            <Lock className="mx-auto h-10 w-10 text-gold-dark" />
            <h2 className="mt-4 font-heading text-2xl font-semibold text-charcoal">
              Sign In Required to Submit Ownership Details
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">
              To protect your ownership records and enable encrypted document
              uploads, please sign in or create a customer account first.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  openAuthModal({
                    mode: "login",
                    subtitle:
                      "Sign in to submit your property selling request directly to Coxora Estates.",
                  })
                }
                className="rounded-lg bg-gold px-6 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-gold-muted"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() =>
                  openAuthModal({
                    mode: "signup",
                    subtitle:
                      "Create a customer account to submit your property selling request.",
                  })
                }
                className="rounded-lg border border-charcoal px-6 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-ivory"
              >
                Create Account
              </button>
            </div>
          </div>
        ) : isAdmin ? (
          <div className="rounded-2xl border border-beige bg-white p-8 text-center shadow-sm">
            <h2 className="font-heading text-xl font-semibold text-charcoal">
              Customer Account Required
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              You are currently signed in with an administrator account. Property
              selling requests can only be submitted from customer accounts.
            </p>
          </div>
        ) : submittedRequest ? (
          <div className="space-y-6">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
                <div>
                  <h2 className="font-heading text-xl font-semibold text-charcoal">
                    Selling Request Submitted ({submittedRequest.sellRequestCode})
                  </h2>
                  <p className="mt-1 text-sm text-neutral-700">
                    Your request for <strong>{submittedRequest.propertyTitle}</strong> is now under review. Upload your ownership proof below to accelerate verification.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-heading text-lg font-semibold text-charcoal">
                Upload Ownership Documents (Optional Now / Anytime in Dashboard)
              </h3>
              <DocumentUploader
                sellRequestId={submittedRequest._id}
                defaultType="ownership_proof"
              />
            </div>

            <div className="flex justify-end">
              <Link
                to="/account/sell-requests"
                className="rounded-lg bg-charcoal px-5 py-2.5 text-sm font-semibold text-gold-light"
              >
                View My Sell Requests
              </Link>
            </div>
          </div>
        ) : (
          <SellPropertyForm
            categories={categories}
            onCreated={setSubmittedRequest}
          />
        )}

        <DirectContactStrip
          heading="Questions about selling your property?"
          className="mt-10"
        />
      </div>
    </div>
  );
}
