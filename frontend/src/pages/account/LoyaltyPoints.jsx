import { useEffect, useState } from "react";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";

export default function LoyaltyPoints() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/loyalty/balance")
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
      <div className="flex items-center gap-3 mb-unit-lg">
        <span className="material-symbols-outlined text-primary text-3xl">
          stars
        </span>
        <h2 className="font-headline-md text-headline-md text-on-surface">
          Loyalty Points
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-md mb-unit-lg">
        <div className="bg-gradient-to-br from-primary/10 to-primary-container/10 rounded-xl p-unit-md text-center">
          <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
            Your Balance
          </p>
          <p className="font-display-lg-mobile text-4xl text-primary font-bold">
            {data?.points || 0}
          </p>
          <p className="font-body-md text-xs text-on-surface-variant mt-1">
            points
          </p>
        </div>
        <div className="bg-surface-container-low rounded-xl p-unit-md text-center">
          <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
            Cash Value
          </p>
          <p className="font-headline-md text-2xl text-on-surface">
            ₹{data?.inrValue || "0.00"}
          </p>
          <p className="font-body-md text-xs text-on-surface-variant mt-1">
            redeemable at checkout (min 100 pts)
          </p>
        </div>
        <div className="bg-surface-container-low rounded-xl p-unit-md text-center">
          <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
            Earn Rate
          </p>
          <p className="font-headline-md text-2xl text-on-surface">
            {data?.pointsPerHundredInr || 1}pt/₹100
          </p>
          <p className="font-body-md text-xs text-on-surface-variant mt-1">
            on every purchase
          </p>
        </div>
      </div>

      <div className="bg-surface-container-low rounded-xl p-unit-md">
        <h3 className="font-label-md text-label-md text-on-surface mb-unit-sm">
          How it works
        </h3>
        <div className="flex flex-col gap-unit-sm">
          {[
            [
              "earn",
              "Earn points",
              `Every ₹100 spent = ${data?.pointsPerHundredInr || 1} point`,
            ],
            [
              "redeem",
              "Redeem at checkout",
              "100 points = ₹10 off (min 100 pts required)",
            ],
            [
              "auto",
              "Auto-applied",
              "Points are added to your account after delivery",
            ],
          ].map(([key, title, desc]) => (
            <div key={key} className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full shiny-gold-gradient flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-white text-base">
                  {key === "earn"
                    ? "add_circle"
                    : key === "redeem"
                      ? "redeem"
                      : "bolt"}
                </span>
              </span>
              <div>
                <p className="font-label-md text-label-md text-on-surface">
                  {title}
                </p>
                <p className="font-body-md text-xs text-on-surface-variant opacity-70">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
