import "./marketplace.css";

import { Plus, Search, Store } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import PageBadgeTitle from "../../components/UI/PageBadgeTitle";
import { beginMarketplaceDiscordLogin } from "../../constants/auth";
import { BREAKPOINTS, LANGUAGES } from "../../constants/general";
import useMediaQuery from "../../hooks/useMediaQuery";
import useTranslation from "../../hooks/useTranslation";
import useAuthStore from "../../store/useAuthStore";
import ListingCard from "./components/ListingCard";
import ListingForm from "./components/ListingForm";
import MarketplaceDialog from "./components/MarketplaceDialog";
import {
  ADENA_PER_GB,
  filterListings,
  ITEM_CATEGORIES,
  LISTING_SORT,
  LISTING_TYPES,
  sortListings,
} from "./marketplace";
import {
  continueAsGuest,
  createListing,
  deleteListing,
  refreshListingPublication,
  updateListing,
} from "./marketplaceService";
import useMarketplace from "./useMarketplace";

const initialFilters = { itemQuery: "", authorQuery: "", quickQuery: "", type: "", category: "", mine: false };

export default function MarketplacePage() {
  const { t, language } = useTranslation();
  const labels = t.marketplace;
  const locale = language === LANGUAGES.UA ? "uk-UA" : "en-US";
  const isMobile = useMediaQuery(BREAKPOINTS.IS_MOBILE);
  const profile = useAuthStore((state) => state.user);
  const { listings, loadState, discordUser, guestUser, getOwner } = useMarketplace();
  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState(LISTING_SORT.NEWEST);
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState("");
  const [refreshingListingId, setRefreshingListingId] = useState(null);
  const refreshTask = useRef(false);
  const operation = useRef(false);
  const publisher = discordUser || guestUser;
  const searchFields = isMobile ? [["quickQuery", labels.quickSearch, labels.quickSearchExample]] : [
    ["itemQuery", labels.searchItem, labels.searchItemExample],
    ["authorQuery", labels.searchAuthor, labels.searchAuthorExample],
  ];
  const hasFilters = Boolean(
    searchFields.some(([field]) => filters[field].trim()) || filters.type || filters.category,
  );
  const orderedListings = useMemo(() => {
    const activeFilters = { ...filters, ...(isMobile ? { itemQuery: "", authorQuery: "" } : { quickQuery: "" }) };
    return sortListings(filterListings(listings, activeFilters), sort);
  }, [listings, filters, sort, isMobile]);
  const visibleListings = orderedListings.filter((listing) => !filters.mine || getOwner(listing));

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

  async function refreshPublication(user, id) {
    if (refreshTask.current) return;
    refreshTask.current = true;
    setRefreshingListingId(id);
    try {
      await refreshListingPublication(user, id);
      toast.success(labels.publicationRefreshed);
    } catch {
      toast.error(labels.refreshPublicationError);
    } finally {
      refreshTask.current = false;
      setRefreshingListingId(null);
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
    <div className="market-page relative min-h-screen w-full space-y-4 py-4 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <PageBadgeTitle
            badgeText={labels.beta}
            title={labels.title}
            subTitle={labels.subtitle}
            bgColor="bg-amber-600"
          />
          <p className="mt-2 text-sm text-amber-200">{labels.betaNotice}</p>
        </div>
        <button
          className="market-primary shrink-0"
          type="button"
          onClick={() => openDialog(publisher ? { type: "create", user: publisher } : { type: "access" })}
        >
          <Plus size={18} aria-hidden="true" /> {labels.create}
        </button>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3 sm:p-4">
        <div className="grid gap-3 md:grid-cols-2">
          {searchFields.map(([field, label, placeholder]) => (
            <label key={field} className="market-label min-w-0">
              <span className={isMobile ? "sr-only" : undefined}>{label}</span>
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
        <div role="group" aria-label={labels.category} className="market-category-filters text-sm">
          {[["", labels.allCategories], ...Object.values(ITEM_CATEGORIES).map((category) => (
            [category, labels.categories[category]]
          ))].map(([category, label]) => (
            <button
              key={category}
              className="market-filter shrink-0 whitespace-nowrap"
              type="button"
              aria-pressed={filters.category === category}
              onClick={() => changeFilter("category", category)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <label className="market-label flex min-w-0 items-center gap-2">
            <span className="shrink-0">{labels.sort}</span>
            <select
              className="market-input market-sort-input min-w-0"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              {Object.values(LISTING_SORT).map((value) => (
                <option key={value} value={value}>{labels.sortOptions[value]}</option>
              ))}
            </select>
          </label>
          {sort !== LISTING_SORT.NEWEST && (
            <p className="text-xs text-slate-400">
              {labels.exchangeRate} 1 GB = {new Intl.NumberFormat(locale).format(ADENA_PER_GB)} Adena.
            </p>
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
                refreshing={refreshingListingId === listing.id}
                refreshDisabled={refreshingListingId !== null}
                onRefresh={() => refreshPublication(owner, listing.id)}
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
