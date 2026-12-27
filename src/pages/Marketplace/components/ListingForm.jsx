import { Plus } from "lucide-react";
import { useId, useRef, useState } from "react";

import NativeSelect from "../../../components/UI/NativeSelect";
import {
  createListingDraft,
  CURRENCIES,
  LIMITS,
  LISTING_TYPES,
  newItem,
  prepareListing,
  PRICE_MODES,
} from "../marketplace";
import ListingItemField from "./ListingItemField";
import MarketplaceDialog from "./MarketplaceDialog";

export default function ListingForm({ listing, user, labels, onCancel, onSave, extraFields }) {
  const [draft, setDraft] = useState(() => createListingDraft(listing, user));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const isTrade = draft.type === LISTING_TYPES.TRADE;
  const isAdena = draft.currency === CURRENCIES.ADENA;
  const adenaHintId = useId();

  function change(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function changeItem(rowId, nextItem) {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) => item.rowId === rowId ? nextItem : item),
    }));
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const result = prepareListing(draft);
    setError(result.error || "");
    if (result.error) return;

    submitting.current = true;
    setBusy(true);
    try {
      const saveError = await onSave(result.payload, extraFields ? new FormData(event.currentTarget) : undefined);
      if (saveError) setError(saveError);
    } catch {
      setError("saveError");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <MarketplaceDialog
      title={listing ? labels.edit : labels.create}
      onClose={onCancel}
      closeLabel={labels.close}
      busy={busy}
      form
    >
      <form className="market-dialog-form" onSubmit={submit}>
        <div className="market-dialog-body" role="region" aria-label={labels.listingDetails} tabIndex={0}>
          <fieldset disabled={busy} className="min-w-0 space-y-5 p-4 sm:p-6">
            {extraFields}
            <fieldset className="min-w-0">
              <legend className="market-label mb-2">{labels.listingType}</legend>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(LISTING_TYPES).map((value) => (
                  <label className="market-choice" key={value}>
                    <input
                      className="peer sr-only"
                      type="radio"
                      name="listing-type"
                      value={value}
                      checked={draft.type === value}
                      onChange={() => change("type", value)}
                    />
                    <span className="market-choice-label">{labels.types[value]}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="min-w-0 space-y-2">
              <legend className="market-label mb-2">{labels.items}</legend>
              {draft.items.map((item, index) => (
                <ListingItemField
                  key={item.rowId}
                  item={item}
                  index={index}
                  canRemove={draft.items.length > 1}
                  onChange={(next) => changeItem(item.rowId, next)}
                  onRemove={() => change("items", draft.items.filter(({ rowId }) => rowId !== item.rowId))}
                  labels={labels}
                />
              ))}
              {draft.items.length < LIMITS.items && (
                <button
                  type="button"
                  className="market-secondary"
                  onClick={() => change("items", [...draft.items, newItem()])}
                >
                  <Plus size={16} aria-hidden="true" /> {labels.addItem}
                </button>
              )}
            </fieldset>

            {isTrade ? (
              <label className="market-label">
                {labels.tradeTerms}
                <textarea
                  rows={3}
                  maxLength={LIMITS.tradeTerms}
                  className="market-input"
                  placeholder={labels.tradePlaceholder}
                  value={draft.tradeTerms}
                  onChange={(event) => change("tradeTerms", event.target.value)}
                />
              </label>
            ) : (
              <fieldset className="min-w-0 space-y-2">
                <legend className="market-label mb-2">
                  {labels.price}
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(PRICE_MODES).map((value) => (
                    <label className="market-choice" key={value}>
                      <input
                        className="peer sr-only"
                        type="radio"
                        name="price-mode"
                        value={value}
                        checked={draft.priceMode === value}
                        onChange={() => change("priceMode", value)}
                      />
                      <span className="market-choice-label">{labels[value]}</span>
                    </label>
                  ))}
                </div>
                {draft.priceMode === PRICE_MODES.FIXED && (
                  <div className="grid grid-cols-[minmax(0,1fr)_8.75rem] gap-2">
                    <input
                      aria-label={labels.price}
                      className="market-input"
                      aria-describedby={isAdena ? adenaHintId : undefined}
                      inputMode="decimal"
                      maxLength={24}
                      required
                      placeholder={isAdena ? "40" : "4.5"}
                      value={draft.amount}
                      onChange={(event) => change("amount", event.target.value)}
                    />
                    <NativeSelect
                      wrapperClassName="w-full"
                      aria-label={labels.currency}
                      className="market-input"
                      value={draft.currency}
                      onChange={(event) => change("currency", event.target.value)}
                    >
                      <option value={CURRENCIES.ADENA}>{labels.adenaKK}</option>
                      <option value={CURRENCIES.GB}>{CURRENCIES.GB}</option>
                    </NativeSelect>
                    {isAdena && (
                      <p id={adenaHintId} className="col-span-2 text-xs text-slate-400">{labels.adenaKKHint}</p>
                    )}
                  </div>
                )}
              </fieldset>
            )}

            <label className="market-label">
              {labels.description}
              <textarea
                rows={2}
                maxLength={LIMITS.description}
                className="market-input"
                placeholder={labels.descriptionPlaceholder}
                value={draft.description}
                onChange={(event) => change("description", event.target.value)}
              />
            </label>

            <fieldset className="min-w-0">
              <legend className="market-label">{labels.contactDetails}</legend>
              <p className="mb-2 text-sm text-slate-400">{labels.contactsPublic}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {Object.entries(labels.contacts).map(([field, label]) => (
                  <label key={field} className="market-label min-w-0">
                    {label}
                    <input
                      className="market-input"
                      autoComplete="off"
                      placeholder={labels.contactExamples[field]}
                      maxLength={LIMITS.contact}
                      value={draft.contacts[field]}
                      onChange={(event) => change("contacts", { ...draft.contacts, [field]: event.target.value })}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          </fieldset>
        </div>
        <div className="market-dialog-actions">
          {error && <p role="alert" className="w-full text-sm text-rose-300">{labels[error]}</p>}
          <button className="market-secondary" type="button" onClick={onCancel} disabled={busy}>{labels.cancel}</button>
          <button className="market-primary" type="submit" disabled={busy}>
            {busy ? labels.saving : listing ? labels.save : labels.publish}
          </button>
        </div>
      </form>
    </MarketplaceDialog>
  );
}
