import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import StockDashboard from "./StockDashboard";
import {
  getStockSheetConfigIssue,
  getStockVehicles,
  hasStockSession,
} from "./lib";
import type { StockVehicle } from "./lib";

export const metadata: Metadata = {
  title: "Internal Vehicle Stock | Aswatha TVS",
  robots: { index: false, follow: false },
};

export const runtime = "nodejs";

export default async function InternalStockPage() {
  if (!(await hasStockSession())) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-lg shadow-slate-900/5 sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e96751]">
            Aswatha TVS · Staff access
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#10264d]">Vehicle stock</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Sign in to view current available, booked, and RTO-in-progress vehicles.
          </p>
          <LoginForm />
        </section>
      </main>
    );
  }

  const configIssue = getStockSheetConfigIssue();
  if (configIssue) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <section className="w-full max-w-2xl rounded-2xl border border-amber-200 bg-white p-7 shadow-sm">
          <h1 className="text-2xl font-bold text-[#10264d]">Stock sheet not connected</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{configIssue}</p>
        </section>
      </main>
    );
  }

  let vehicles: StockVehicle[] = [];
  let loadError: string | null = null;
  try {
    vehicles = await getStockVehicles();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unable to load the stock sheet.";
  }

  if (loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <section className="w-full max-w-2xl rounded-2xl border border-red-200 bg-white p-7 shadow-sm">
          <h1 className="text-2xl font-bold text-[#10264d]">Could not load vehicle stock</h1>
          <p className="mt-3 text-sm leading-6 text-red-700">{loadError}</p>
        </section>
      </main>
    );
  }

  return <StockDashboard vehicles={vehicles} />;
}
