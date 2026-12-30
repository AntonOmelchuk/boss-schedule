import "./marketplace.css";

import { Plus, Search, SlidersHorizontal, Store } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";

import ListingGridSkeleton from "../../components/skeletons/ListingGridSkeleton";
import PageBadgeTitle from "../../components/UI/PageBadgeTitle";
import { beginMarketplaceDiscordLogin } from "../../constants/auth";
import { BREAKPOINTS, LANGUAGES } from "../../constants/general";
import useMediaQuery from "../../hooks/useMediaQuery";
import useTranslation from "../../hooks/useTranslation";
import useAuthStore from "../../store/useAuthStore";
import ListingCard from "./components/ListingCard";
import ListingForm from "./components/ListingForm";
import MarketplaceDialog from "./components/MarketplaceDialog";
import MarketplaceFilters from "./components/MarketplaceFilters";
import { filterListings, ITEM_CATEGORIES, LISTING_SORT, LISTING_TYPES, sortListings } from "./marketplace";
import {
  continueAsGuest,
  createListing,
  deleteListing,
  refreshListingPublication,
  updateListing,
} from "./marketplaceService";
import useMarketplace from "./useMarketplace";

const SEARCH_KEYS = { quickQuery: "q", itemQuery: "item", authorQuery: "author" };
const FILTER_KEYS = [...Object.values(SEARCH_KEYS), "type", "category", "mine", "owner", "listing"];

function parseOption(params, key, options, fallback = "") {
  const value = params.get(key);
  return Object.values(options).includes(value) ? value : fallback;
}

export default function MarketplacePage() {
  const { t, language } = useTranslation();
  const labels = t.marketplace;
  const locale = language === LANGUAGES.UA ? "uk-UA" : "en-US";
  const isMobile = useMediaQuery(BREAKPOINTS.IS_MOBILE);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000 * 30);
    return () => clearInterval(timer);
  }, []);
  const profile = useAuthStore((state) => state.user);
  const { listings, loadState, discordUser, guestUser, getOwner } = useMarketplace();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => ({
    quickQuery: params.get("q") || "",
    itemQuery: params.get("item") || "",
    authorQuery: params.get("author") || "",
    type: parseOption(params, "type", LISTING_TYPES),
    category: parseOption(params, "category", ITEM_CATEGORIES),
    owners: params.getAll("owner").filter(Boolean),
    legacyMine: params.get("mine") === "1",
  }), [params]);
  const myOwnerIds = [
    discordUser && !discordUser.isAnonymous ? discordUser.uid : null,
    guestUser?.isAnonymous ? guestUser.uid : null,
  ].filter(Boolean);
  const mine = filters.owners.length
    ? filters.owners.every((id) => myOwnerIds.includes(id))
    : filters.legacyMine;
  const sharedOwnerFilter = filters.owners.length > 0 && !mine;
  const listingId = params.get("listing");
  const sort = parseOption(params, "sort", LISTING_SORT, LISTING_SORT.NEWEST);
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState("");
  const [refreshingListingId, setRefreshingListingId] = useState(null);
  const refreshTask = useRef(false);
  const operation = useRef(false);
  const publisher = discordUser || guestUser;
  const searchFields = [
    ["quickQuery", labels.quickSearch, labels.quickSearchExample],
    ["itemQuery", labels.searchItem, labels.searchItemExample],
    ["authorQuery", labels.searchAuthor, labels.searchAuthorExample],
  ].filter(([field]) => (isMobile ? field === "quickQuery" : field !== "quickQuery") || filters[field]);
  const hasFilters = Boolean(
    Object.keys(SEARCH_KEYS).some((field) => filters[field].trim()) ||
    filters.type || filters.category || mine || sharedOwnerFilter,
  );
  const activeFilterCount = [filters.type, filters.category, mine || sharedOwnerFilter, sort !== LISTING_SORT.NEWEST]
    .filter(Boolean).length;
  const orderedListings = useMemo(
    () => sortListings(filterListings(listings, filters), sort),
    [listings, filters, sort],
  );
  const visibleListings = listingId
    ? listings.filter(({ id }) => id === listingId)
    : orderedListings.filter((listing) => {
      if (filters.owners.length) return filters.owners.includes(listing.ownerUid);
      return !filters.legacyMine || Boolean(getOwner(listing));
    });

  function updateParams(values, replace = false) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      for (const [key, value] of Object.entries(values)) {
        if (Array.isArray(value)) {
          next.delete(key);
          value.forEach((item) => next.append(key, item));
        } else if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    }, { replace, preventScrollReset: true });
  }

  function changeFilter(field, value) {
    if (field === "mine") {
      updateParams({ owner: value ? myOwnerIds : [], mine: "" });
      return;
    }
    const key = SEARCH_KEYS[field] || field;
    updateParams({ [key]: value }, Boolean(SEARCH_KEYS[field]));
  }

  function clearAdvancedFilters() {
    updateParams({ type: "", category: "", mine: "", owner: "", sort: "" });
  }

  function clearFilters(replace = false) {
    updateParams(Object.fromEntries(FILTER_KEYS.map((key) => [key, ""])), replace);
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
      clearFilters(true);
    }
    openDialog(null);
  }

  const filterControls = (
    <MarketplaceFilters
      labels={labels}
      locale={locale}
      filters={{ ...filters, mine }}
      onFilterChange={changeFilter}
      sort={sort}
      onSortChange={(value) => updateParams({ sort: value === LISTING_SORT.NEWEST ? "" : value })}
      showMine={myOwnerIds.length > 0}
    />
  );

  return (
    <div className="market-page relative min-h-screen w-full space-y-4 py-4 sm:space-y-6">
      <div>
        <PageBadgeTitle
          badgeText={labels.beta}
          title={labels.title}
          subTitle={labels.subtitle}
          bgColor="bg-amber-600"
          action={(
            <button
              className="market-primary market-create-button shrink-0 whitespace-nowrap text-sm"
              type="button"
              aria-label={labels.create}
              onClick={() => openDialog(publisher ? { type: "create", user: publisher } : { type: "access" })}
            >
              <Plus size={16} aria-hidden="true" /> {isMobile ? labels.createShort : labels.create}
            </button>
          )}
        />
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-sm text-amber-200">{labels.betaNotice}</p>
          <button type="button" aria-haspopup="dialog" onClick={() => openDialog({ type: "guide" })}
            className="cursor-pointer text-sm font-semibold text-amber-300 underline underline-offset-4
              hover:text-amber-100">
            {labels.guide.open}
          </button>
        </div>
      </div>

      {listingId ? (
        <button type="button" className="market-secondary text-sm" onClick={() => updateParams({ listing: "" })}>
          {labels.allListings}
        </button>
      ) : (
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3 sm:p-4">
          <div className={isMobile
            ? "market-mobile-search flex flex-wrap items-center gap-2"
            : "grid grid-cols-2 gap-3"}>
            {searchFields.map(([field, label, placeholder]) => (
              <label key={field} className={`market-label min-w-0
                ${isMobile && field !== "quickQuery" ? "order-last w-full" : "flex-1"}`}>
                <span className={isMobile ? "sr-only" : undefined}>{label}</span>
                <span className="relative block">
                  <Search
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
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
            {isMobile && (
              <button
                type="button"
                className="market-filter shrink-0 text-sm"
                aria-haspopup="dialog"
                data-active={activeFilterCount > 0}
                onClick={() => openDialog({ type: "filters" })}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                {labels.filters}
                {activeFilterCount > 0 && <span className="text-xs tabular-nums">{activeFilterCount}</span>}
              </button>
            )}
          </div>
          {!isMobile && filterControls}
          {sharedOwnerFilter && (
            <button type="button" className="market-filter text-sm" onClick={() => updateParams({ owner: "" })}>
              {labels.clearSharedOwner}
            </button>
          )}
        </div>
      )}

      {loadState === "loading" ? (
        <ListingGridSkeleton label={labels.loading} />
      ) : loadState === "loadError" ? (
        <div role="alert" className="py-12 text-center text-slate-300">
          {labels.loadError}
        </div>
      ) : visibleListings.length ? (
        <div className="market-card-grid">
          {visibleListings.map((listing, index) => {
            const owner = getOwner(listing);
            return (
              <ListingCard
                now={now}
                isLast={index === visibleListings.length - 1}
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
          <p role="status">{listingId ? labels.listingUnavailable : mine ? labels.emptyMine
            : hasFilters ? labels.noResults : labels.empty}</p>
          {hasFilters && !listingId && (
            <button className="market-secondary" type="button" onClick={() => clearFilters()}>
              {labels.clear}
            </button>
          )}
        </div>
      )}

      {dialog?.type === "filters" && (
        <MarketplaceDialog title={labels.filters} onClose={() => openDialog(null)} closeLabel={labels.close}>
          <div className="market-dialog-body p-4">{filterControls}</div>
          <div className="market-dialog-actions">
            <button
              className="market-secondary"
              type="button"
              disabled={!activeFilterCount}
              onClick={clearAdvancedFilters}
            >
              {labels.clear}
            </button>
            <button className="market-primary" type="button" onClick={() => openDialog(null)}>
              {labels.done}
            </button>
          </div>
        </MarketplaceDialog>
      )}

      {dialog?.type === "guide" && (
        <MarketplaceDialog title={labels.guide.title} onClose={() => openDialog(null)} closeLabel={labels.close}>
          <ol className="list-decimal space-y-4 py-4 ps-9 pe-4 text-sm text-slate-300 sm:pe-6">
            {labels.guide.steps.map(([title, description]) => (
              <li key={title} className="ps-1">
                <h3 className="mb-1 font-semibold text-slate-100">{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </MarketplaceDialog>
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
