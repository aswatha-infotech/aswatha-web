"use client";

import { Fragment, useMemo, useState } from "react";
import { logout } from "./actions";
import type { StockVehicle } from "./lib";
import { STOCK_STATUSES, normalizeStockStatus } from "./statuses";
import type { StockSummaryCategory } from "./statuses";

const statusTabs = ["All", ...STOCK_STATUSES] as const;
type Filter = (typeof statusTabs)[number];
type VehicleCategory = "Scooter" | "Motorcycle" | "EV" | "MOPED" | "Other";
const summaryCategories: StockSummaryCategory[] = [
  "Open Stock",
  "Booked",
  "RTO Pending",
  "Other statuses",
];

const vehicleModels: { category: Exclude<VehicleCategory, "Other">; model: string; aliases: string[] }[] = [
  { category: "Scooter", model: "Jupiter 110", aliases: ["JUPITER110", "JUPITER"] },
  { category: "Scooter", model: "Jupiter 125", aliases: ["JUPITER125"] },
  { category: "Scooter", model: "Ntorq 125", aliases: ["NTORQ125"] },
  { category: "Scooter", model: "Ntorq 150", aliases: ["NTORQ150"] },
  { category: "Scooter", model: "Zest", aliases: ["ZEST", "ZEST110"] },
  { category: "Motorcycle", model: "Sport", aliases: ["SPORT"] },
  { category: "Motorcycle", model: "Radeon", aliases: ["RADEON"] },
  { category: "Motorcycle", model: "Raider", aliases: ["RAIDER"] },
  { category: "Motorcycle", model: "Ronin", aliases: ["RONIN"] },
  { category: "Motorcycle", model: "Apache RTR 160 4V", aliases: ["APACHERTR1604V", "APACHE1604V"] },
  { category: "Motorcycle", model: "Apache RTR 160 2V", aliases: ["APACHERTR1602V", "APACHE1602V"] },
  { category: "Motorcycle", model: "Apache RTR 200 4V", aliases: ["APACHERTR2004V", "APACHE2004V"] },
  { category: "Motorcycle", model: "Apache RTR 310", aliases: ["APACHERTR310", "APACHE310", "RTR310"] },
  { category: "Motorcycle", model: "Apache RR 310", aliases: ["APACHERR310", "RR310"] },
  { category: "EV", model: "iQube", aliases: ["IQUBE"] },
  { category: "EV", model: "Orbiter", aliases: ["ORBITER"] },
  { category: "MOPED", model: "XL 100", aliases: ["XL100"] },
  { category: "MOPED", model: "XL 100 HD", aliases: ["XL100HD"] },
];

const vehicleCategoryOrder: Exclude<VehicleCategory, "Other">[] = [
  "Scooter",
  "Motorcycle",
  "EV",
  "MOPED",
];

function normalizeModel(model: string) {
  return model.toUpperCase().replace(/^TVS\s*/, "").replace(/[^A-Z0-9]/g, "");
}

type AvailableVariantGroup = {
  key: string;
  category: VehicleCategory;
  model: string;
  variant: string;
  colour: string;
  count: number;
};
type AvailableCategoryGroup = {
  category: VehicleCategory;
  variants: AvailableVariantGroup[];
  count: number;
};

const categoryStyles: Record<StockSummaryCategory, string> = {
  "Open Stock": "bg-emerald-50 text-emerald-700",
  Booked: "bg-amber-50 text-amber-700",
  "RTO Pending": "bg-blue-50 text-blue-700",
  "Other statuses": "bg-slate-100 text-slate-600",
};

export default function StockDashboard({ vehicles }: { vehicles: StockVehicle[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () =>
      Object.fromEntries(
        summaryCategories.map((category) => [
          category,
          vehicles.filter((vehicle) => vehicle.category === category).length,
        ]),
      ) as Record<StockSummaryCategory, number>,
    [vehicles],
  );
  const statusCounts = useMemo(
    () =>
      STOCK_STATUSES.map((status) => ({
        status,
        count: vehicles.filter(
          (vehicle) => normalizeStockStatus(vehicle.status) === normalizeStockStatus(status),
        ).length,
      })),
    [vehicles],
  );
  const visibleVehicles = vehicles.filter((vehicle) => {
    const matchesFilter =
      filter === "All" || normalizeStockStatus(vehicle.status) === normalizeStockStatus(filter);
    const searchableText = `${vehicle.model} ${vehicle.variant} ${vehicle.colour} ${vehicle.status}`.toLowerCase();
    return matchesFilter && searchableText.includes(query.toLowerCase().trim());
  });
  const availableVariantGroups = useMemo(() => {
    const groups = new Map<string, AvailableVariantGroup>();
    const searchQuery = query.toLowerCase().trim();

    vehicles
      .filter((vehicle) => normalizeStockStatus(vehicle.status) === normalizeStockStatus("Open Stock"))
      .forEach((vehicle) => {
        const sourceModel = vehicle.model.trim();
        const definition = vehicleModels.find((entry) =>
          entry.aliases.includes(normalizeModel(sourceModel)),
        );
        const model = definition?.model || sourceModel || "Unclassified";
        const category = definition?.category || "Other";
        const variant = vehicle.variant.trim() || "—";
        const colour = vehicle.colour.trim() || "—";
        const key = JSON.stringify([
          category,
          model.toLowerCase(),
          variant.toLowerCase(),
          colour.toLowerCase(),
        ]);
        let group = groups.get(key);

        if (!group) {
          group = { key, category, model, variant, colour, count: 0 };
          groups.set(key, group);
        }

        group.count += 1;
      });

    return Array.from(groups.values()).filter((group) =>
      `${group.category} ${group.model} ${group.variant} ${group.colour}`
        .toLowerCase()
        .includes(searchQuery),
    );
  }, [vehicles, query]);
  const availableCategoryGroups = useMemo<AvailableCategoryGroup[]>(() => {
    const categoryOrder: VehicleCategory[] = [...vehicleCategoryOrder];
    if (availableVariantGroups.some((group) => group.category === "Other")) {
      categoryOrder.push("Other");
    }

    return categoryOrder
      .map((category) => {
        const variants = availableVariantGroups.filter((group) => group.category === category);
        return {
          category,
          variants,
          count: variants.reduce((total, group) => total + group.count, 0),
        };
      })
      .filter(({ variants }) => variants.length > 0 || !query.trim());
  }, [availableVariantGroups, query]);
  const availableVehicleCount = availableCategoryGroups.reduce((total, group) => total + group.count, 0);
  const availableVariantColourGroupCount = availableCategoryGroups.reduce(
    (total, group) => total + group.variants.length,
    0,
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e96751]">
              Aswatha TVS · Internal
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#10264d] sm:text-4xl">
              Vehicle stock
            </h1>
            <p className="mt-2 text-sm text-slate-500">Live view from the stock sheet</p>
          </div>
          <form action={logout}>
            <button
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white"
              type="submit"
            >
              Sign out
            </button>
          </form>
        </header>

        <section aria-label="Stock summary" className="grid gap-4 py-7 sm:grid-cols-2 lg:grid-cols-4">
          {summaryCategories.map((category) => (
            <article key={category} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">{category}</p>
              <p className="mt-3 text-3xl font-bold tabular-nums text-[#10264d]">{counts[category]}</p>
            </article>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" aria-label="Filter vehicles by status">
              {statusTabs.map((status) => (
                <button
                  aria-pressed={filter === status}
                  className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
                    filter === status
                      ? "bg-[#10264d] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                  key={status}
                  onClick={() => setFilter(status)}
                  type="button"
                >
                  {status}
                  {status !== "All" && (
                    <span className="ml-1.5 opacity-70">
                      {statusCounts.find((entry) => entry.status === status)?.count ?? 0}
                    </span>
                  )}
                  {status === "All" && <span className="ml-1.5 opacity-70">{vehicles.length}</span>}
                </button>
              ))}
            </div>
            <label className="sr-only" htmlFor="stock-search">
              Search stock
            </label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#10264d] focus:ring-2 focus:ring-[#10264d]/15 lg:max-w-xs"
              id="stock-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search model, variant, colour..."
              type="search"
              value={query}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  {filter === "Open Stock" ? (
                    <>
                      <th className="px-5 py-3.5 font-semibold">Model</th>
                      <th className="px-5 py-3.5 font-semibold">Variant</th>
                      <th className="px-5 py-3.5 font-semibold">Colour</th>
                      <th className="px-5 py-3.5 font-semibold">Available count</th>
                    </>
                  ) : (
                    <>
                      <th className="px-5 py-3.5 font-semibold">Model</th>
                      <th className="px-5 py-3.5 font-semibold">Variant</th>
                      <th className="px-5 py-3.5 font-semibold">Colour</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filter === "Open Stock" ? (
                  availableCategoryGroups.length > 0 ? (
                    availableCategoryGroups.map((group) => (
                      <Fragment key={group.category}>
                        <tr className="bg-slate-50">
                          <th className="px-5 py-3 font-semibold text-[#10264d]" colSpan={4} scope="rowgroup">
                            {group.category}
                            <span className="ml-2 font-normal text-slate-500">
                              {group.count} available
                            </span>
                          </th>
                        </tr>
                        {group.variants.length > 0 ? (
                          group.variants.map((variant) => (
                            <tr className="text-slate-700 transition hover:bg-slate-50" key={variant.key}>
                              <td className="px-5 py-4 font-semibold text-[#10264d]">{variant.model}</td>
                              <td className="px-5 py-4">{variant.variant}</td>
                              <td className="px-5 py-4">{variant.colour}</td>
                              <td className="px-5 py-4 font-semibold tabular-nums">{variant.count}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td className="px-5 py-4 text-slate-500" colSpan={4}>
                              No available vehicles
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))
                  ) : (
                    <tr>
                      <td className="px-5 py-12 text-center text-slate-500" colSpan={4}>
                        {vehicles.length === 0
                          ? "No vehicles are listed in the sheet yet."
                          : "No available vehicles match this search."}
                      </td>
                    </tr>
                  )
                ) : (
                  visibleVehicles.map((vehicle, index) => (
                      <tr
                        className="text-slate-700 transition hover:bg-slate-50"
                        key={`${vehicle.model}-${vehicle.variant}-${vehicle.colour}-${index}`}
                      >
                        <td className="px-5 py-4 font-semibold text-[#10264d]">{vehicle.model || "—"}</td>
                        <td className="px-5 py-4">{vehicle.variant || "—"}</td>
                        <td className="px-5 py-4">{vehicle.colour || "—"}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${categoryStyles[vehicle.category]}`}>
                            {vehicle.status || "Status not set"}
                          </span>
                        </td>
                      </tr>
                  ))
                )}
                {filter !== "Open Stock" && visibleVehicles.length === 0 && (
                  <tr>
                    <td className="px-5 py-12 text-center text-slate-500" colSpan={4}>
                      {vehicles.length === 0 ? "No vehicles are listed in the sheet yet." : "No vehicles match this filter."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            {filter === "Open Stock"
              ? `Showing ${availableVariantColourGroupCount} variant-colour groups (${availableVehicleCount} available vehicles)`
              : `Showing ${visibleVehicles.length} of ${vehicles.length} vehicles`}
          </p>
        </section>
      </div>
    </main>
  );
}
