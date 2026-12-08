import "./marketplace.css";

import { Plus, Search, Store } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { beginMarketplaceDiscordLogin } from "../../constants/auth";
import { LANGUAGES } from "../../constants/general";
import useTranslation from "../../hooks/useTranslation";
import useAuthStore from "../../store/useAuthStore";
import ListingCard from "./components/ListingCard";
import ListingForm from "./components/ListingForm";
import MarketplaceDialog from "./components/MarketplaceDialog";
import { filterListings, LISTING_TYPES } from "./marketplace";
import { continueAsGuest, createListing, deleteListing, updateListing } from "./marketplaceService";
import useMarketplace from "./useMarketplace";

const initialFilters = { itemQuery: "", authorQuery: "", type: "", mine: false };

export default function MarketplacePage() {
  const { t, language } = useTranslation();
  const labels = t.marketplace;
  const locale = language === LANGUAGES.UA ? "uk-UA" : "en-US";
  const profile = useAuthStore((state) => state.user);
  const { listings, loadState, discordUser, guestUser, getOwner } = useMarketplace();
  const [filters, setFilters] = useState(initialFilters);
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState("");
  const operation = useRef(false);
  const publisher = discordUser || guestUser;
  const hasFilters = Boolean(filters.itemQuery.trim() || filters.authorQuery.trim() || filters.type);
  const visibleListings = useMemo(() => filterListings(listings, filters), [listings, filters])
    .filter((listing) => !filters.mine || getOwner(listing));

  function changeFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function openDialog(next) {
    setDialogError("");
    setDialog(next);
  }

  async function startGuestListing() {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    setDialogError("");
    try {
      const user = await continueAsGuest();
      openDialog({ type: "create", user });
    } catch {
      setDialogError(labels.guestError);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function removeListing() {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    setDialogError("");
    try {
      await deleteListing(dialog.user, dialog.listing.id);
      openDialog(null);
    } catch {
      setDialogError(labels.deleteError);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function saveListing(payload) {
    if (dialog.listing) {
      await updateListing(dialog.user, dialog.listing.id, payload);
    } else {
      await createListing(dialog.user, payload);
      setFilters(initialFilters);
    }
    openDialog(null);
  }

  return (
    <div className="market-page relative mx-auto max-w-7xl space-y-4 sm:space-y-6">
      <section className="market-hero flex flex-col gap-4 rounded-3xl p-4 sm:flex-row
        sm:items-center sm:justify-between sm:p-7">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-amber-400/30
            bg-amber-400/10 text-amber-300 sm:size-15">
            <Store size={25} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h1 className="text-2xl font-black tracking-tight text-slate-50 sm:text-4xl">{labels.title}</h1>
              <span className="rounded-md border border-amber-400/35 bg-amber-400/10 px-2 py-0.5
                text-xs font-bold text-amber-200">
                {labels.beta}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-300">{labels.subtitle}</p>
            <p className="mt-2 text-sm text-amber-200">{labels.betaNotice}</p>
          </div>
        </div>
        <button
          className="market-primary shrink-0"
          type="button"
          onClick={() => openDialog(publisher ? { type: "create", user: publisher } : { type: "access" })}
        >
          <Plus size={18} aria-hidden="true" /> {labels.create}
        </button>
      </section>

      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3 sm:p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["itemQuery", labels.searchItem, labels.searchItemExample],
            ["authorQuery", labels.searchAuthor, labels.searchAuthorExample],
          ].map(([field, label, placeholder]) => (
            <label key={field} className="market-label min-w-0">
              {label}
              <span className="relative block">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  placeholder={placeholder}
                  value={filters[field]}
                  className="market-input market-search-input"
                  onChange={(event) => changeFilter(field, event.target.value)}
                />
              </span>
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label={labels.listingType} className="flex flex-wrap gap-1.5 text-sm">
            {[["", labels.all], ...Object.values(LISTING_TYPES).map((type) => [type, labels.types[type]])]
              .map(([type, label]) => (
                <button
                  key={type}
                  className="market-filter"
                  type="button"
                  aria-pressed={filters.type === type}
                  onClick={() => changeFilter("type", type)}
                >
                  {label}
                </button>
              ))}
          </div>
          {publisher && (
            <button
              type="button"
              className="market-filter text-sm"
              aria-pressed={filters.mine}
              onClick={() => changeFilter("mine", !filters.mine)}
            >
              {labels.mine}
            </button>
          )}
        </div>
      </div>

      {loadState !== "ready" ? (
        <div role={loadState === "loadError" ? "alert" : "status"} className="py-12 text-center text-slate-300">
          {labels[loadState]}
        </div>
      ) : visibleListings.length ? (
        <div className="market-card-grid">
          {visibleListings.map((listing) => {
            const owner = getOwner(listing);
            return (
              <ListingCard
                key={listing.id}
                listing={listing}
                locale={locale}
                labels={labels}
                owned={Boolean(owner)}
                onEdit={() => openDialog({ type: "edit", listing, user: owner })}
                onDelete={() => openDialog({ type: "delete", listing, user: owner })}
              />
            );
          })}
        </div>
      ) : (
        <div className="grid min-h-44 justify-items-center content-center gap-3 rounded-2xl
          border border-dashed border-slate-700 p-4 text-center text-slate-300">
          <Store size={25} className="text-slate-500" aria-hidden="true" />
          <p role="status">{hasFilters ? labels.noResults : filters.mine ? labels.emptyMine : labels.empty}</p>
          {hasFilters && (
            <button className="market-secondary" type="button" onClick={() => setFilters(initialFilters)}>
              {labels.clear}
            </button>
          )}
        </div>
      )}

      {dialog?.type === "access" && (
        <MarketplaceDialog title={labels.create} onClose={() => openDialog(null)} closeLabel={labels.close} busy={busy}>
          <div className="space-y-4 p-4 sm:p-6">
            <p className="text-sm text-slate-300">{labels.guestExplanation}</p>
            {dialogError && <p role="alert" className="text-sm text-rose-300">{dialogError}</p>}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                className="market-primary"
                disabled={busy}
                onClick={beginMarketplaceDiscordLogin}
              >
                {labels.login}
              </button>
              <button type="button" className="market-secondary" onClick={startGuestListing} disabled={busy}>
                {busy ? labels.startingGuest : labels.continueAsGuest}
              </button>
            </div>
          </div>
        </MarketplaceDialog>
      )}

      {(dialog?.type === "edit" || dialog?.type === "create") && (
        <ListingForm
          listing={dialog.listing}
          user={dialog.user.isAnonymous || profile?.discord_id !== dialog.user.uid ? null : profile}
          labels={labels}
          onCancel={() => openDialog(null)}
          onSave={saveListing}
        />
      )}

      {dialog?.type === "delete" && (
        <MarketplaceDialog title={labels.delete} onClose={() => openDialog(null)} closeLabel={labels.close} busy={busy}>
          <p className="p-4 text-sm text-slate-300 sm:p-6">{labels.deletePrompt}</p>
          <div className="market-dialog-actions">
            {dialogError && <p role="alert" className="w-full text-sm text-rose-300">{dialogError}</p>}
            <button className="market-secondary" type="button" onClick={() => openDialog(null)} disabled={busy}>
              {labels.cancel}
            </button>
            <button
              className="market-primary bg-rose-600! text-white! hover:bg-rose-500!"
              type="button"
              onClick={removeListing}
              disabled={busy}
            >
              {busy ? labels.deleting : labels.delete}
            </button>
          </div>
        </MarketplaceDialog>
      )}
    </div>
  );
}
