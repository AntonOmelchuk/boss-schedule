import "../../Marketplace/marketplace.css";

import { getAuth } from "firebase/auth";
import { get, ref } from "firebase/database";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { LANGUAGES } from "../../../constants/general";
import useTranslation from "../../../hooks/useTranslation";
import { db } from "../../../services/firebase";
import ListingCard from "../../Marketplace/components/ListingCard";
import ListingForm from "../../Marketplace/components/ListingForm";
import MarketplaceDialog from "../../Marketplace/components/MarketplaceDialog";
import { filterListings, LISTING_SORT, sortListings } from "../../Marketplace/marketplace";
import {
  deleteExpiredListings,
  deleteListing,
  refreshListingPublication,
  subscribeToListings,
  updateListing,
} from "../../Marketplace/marketplaceService";

const DATE_FIELDS = ["createdAt", "publishedAt", "updatedAt"];

function toLocalInput(timestamp) {
  if (!Number.isFinite(timestamp)) return "";
  const date = new Date(timestamp);
  return new Date(timestamp - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 19);
}

function readDate(form, listing, key) {
  const input = form.get(key);
  if (!input) return null;
  return input === toLocalInput(listing[key]) ? listing[key] : new Date(input).getTime();
}

export default function MarketplaceAdmin() {
  const { t, language } = useTranslation();
  const labels = t.marketplace;
  const locale = language === LANGUAGES.UA ? "uk-UA" : "en-US";
  const [listings, setListings] = useState([]);
  const [loadState, setLoadState] = useState("loading");
  const [ownerLabels, setOwnerLabels] = useState({});
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => subscribeToListings((records) => {
    setListings(records);
    setLoadState("ready");
  }, () => setLoadState("loadError")), []);

  useEffect(() => {
    let active = true;
    get(ref(db, "users")).then((snapshot) => {
      if (!active) return;
      const names = {};
      snapshot.forEach((child) => {
        const user = child.val();
        const name = user?.char_name || user?.username;
        if (typeof name === "string" && name.trim()) names[child.key] = name.trim();
      });
      setOwnerLabels(names);
    }).catch(() => {
      // The editor still accepts a UID if owner suggestions are unavailable.
    });
    return () => { active = false; };
  }, []);

  const visibleListings = useMemo(() => {
    const term = query.trim();
    const matches = new Set(filterListings(listings, { quickQuery: term }));
    const filtered = listings.filter((listing) =>
      matches.has(listing) || listing.id.includes(term) || listing.ownerUid.includes(term) ||
      ownerLabels[listing.ownerUid]?.toLowerCase().includes(term.toLowerCase()));
    return sortListings(filtered, LISTING_SORT.NEWEST);
  }, [listings, query, ownerLabels]);

  async function runAction(action, successMessage, errorMessage) {
    setBusy(true);
    try {
      const result = await action();
      toast.success(typeof successMessage === "function" ? successMessage(result) : successMessage);
      setDialog(null);
    } catch {
      toast.error(errorMessage);
    } finally {
      setBusy(false);
    }
  }

  async function saveListing(payload, form) {
    const { listing } = dialog;
    const ownerUid = String(form.get("ownerUid") || "").trim();
    if (!ownerUid) return "adminOwnerRequired";

    const createdAt = readDate(form, listing, "createdAt");
    const publishedAt = readDate(form, listing, "publishedAt");
    const updatedAt = readDate(form, listing, "updatedAt");
    const now = Date.now();
    if (!(createdAt > 0 && createdAt <= now) || [publishedAt, updatedAt].some(
      (value) => value !== null && !(value >= createdAt && value <= now),
    )) return "adminDatesInvalid";

    await updateListing(getAuth().currentUser, listing.id, {
      ...payload,
      ownerUid,
      createdAt,
      publishedAt,
    }, updatedAt);
    toast.success(labels.adminSaved);
    setDialog(null);
  }

  function cleanup() {
    if (!window.confirm(labels.cleanupConfirm)) return;
    return runAction(deleteExpiredListings, (count) => `${labels.removedCount}: ${count}`, labels.deleteError);
  }

  return (
    <section className="market-page space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="market-label min-w-0 flex-1">
          {labels.adminSearch}
          <input className="market-input" type="search" value={query}
            onChange={(event) => setQuery(event.target.value)} />
        </label>
        <button type="button" className="market-secondary" onClick={cleanup} disabled={busy}>
          {labels.cleanup}
        </button>
      </div>
      {loadState !== "ready" ? (
        <p role={loadState === "loadError" ? "alert" : "status"}>{labels[loadState]}</p>
      ) : visibleListings.length ? (
        <div className="market-card-grid">
          {visibleListings.map((listing, index) => (
            <div key={listing.id} className="flex min-w-0 flex-col gap-2">
              <p className="break-all text-xs text-slate-400">
                {labels.adminOwner} <code>{listing.ownerUid}</code>
                {ownerLabels[listing.ownerUid] && <span> · {ownerLabels[listing.ownerUid]}</span>}
                <br />
                {labels.adminListingId} <code>{listing.id}</code>
              </p>
              <ListingCard listing={listing} labels={labels} locale={locale} now={Date.now()}
                moderator isLast={index === visibleListings.length - 1}
                refreshDisabled={busy}
                onRefresh={() => runAction(
                  () => refreshListingPublication(getAuth().currentUser, listing.id),
                  labels.publicationRefreshed, labels.refreshPublicationError,
                )}
                onEdit={() => setDialog({ type: "edit", listing })}
                onDelete={() => setDialog({ type: "delete", listing })}
              />
            </div>
          ))}
        </div>
      ) : <p role="status">{query.trim() ? labels.noResults : labels.empty}</p>}

      {dialog?.type === "edit" && (
        <ListingForm key={dialog.listing.id} listing={dialog.listing} labels={labels}
          onCancel={() => setDialog(null)} onSave={saveListing}
          extraFields={(
            <fieldset className="grid gap-3 sm:grid-cols-3">
              <label className="market-label sm:col-span-3">
                {labels.adminOwner}
                <input name="ownerUid" type="text" className="market-input" autoComplete="off"
                  defaultValue={dialog.listing.ownerUid} required maxLength={128} list="marketplace-owner-options" />
                <datalist id="marketplace-owner-options">
                  {Object.entries(ownerLabels).map(([uid, name]) => <option key={uid} value={uid} label={name} />)}
                </datalist>
                <span className="text-xs text-slate-400">{labels.adminOwnerHelp}</span>
              </label>
              {DATE_FIELDS.map((field) => (
                <label key={field} className="market-label min-w-0">
                  {labels.adminDates[field]}
                  <input name={field} type="datetime-local" step="1" className="market-input"
                    defaultValue={field === "updatedAt" ? "" : toLocalInput(dialog.listing[field])}
                    required={field === "createdAt"} />
                </label>
              ))}
              <p className="text-xs text-slate-400 sm:col-span-3">{labels.adminDatesHelp}</p>
            </fieldset>
          )}
        />
      )}
      {dialog?.type === "delete" && (
        <MarketplaceDialog title={labels.delete} closeLabel={labels.close} busy={busy} onClose={() => setDialog(null)}>
          <p className="p-4 text-sm text-slate-300">{labels.deletePrompt}</p>
          <div className="market-dialog-actions">
            <button type="button" className="market-secondary" disabled={busy} onClick={() => setDialog(null)}>
              {labels.cancel}
            </button>
            <button type="button" className="market-primary" disabled={busy}
              onClick={() => runAction(
                () => deleteListing(getAuth().currentUser, dialog.listing.id), labels.adminDeleted, labels.deleteError,
              )}>
              {busy ? labels.deleting : labels.delete}
            </button>
          </div>
        </MarketplaceDialog>
      )}
    </section>
  );
}
