import { ChevronDown, X } from "lucide-react";
import { useId, useState } from "react";

import {
  findCatalogItem,
  ITEM_CATEGORIES,
  LIMITS,
  MARKET_CATALOG,
  matchesCatalogItem,
  normalizeSearch,
  supportsEnchant,
} from "../marketplace";

const inputStyle = "market-input";

export default function ListingItemField({ item, index, canRemove, onChange, onRemove, labels }) {
  const [showCatalog, setShowCatalog] = useState(false);
  const prefix = useId();
  const preset = findCatalogItem(item.catalogId);
  const canEnchant = supportsEnchant(item.category);
  const search = normalizeSearch(item.name);
  const matches = MARKET_CATALOG.filter((option) => matchesCatalogItem(option, search)).slice(0, 7);

  function changeCategory(category, fields = {}) {
    onChange({ ...item, ...fields, category, enchant: supportsEnchant(category) ? item.enchant : "" });
  }

  function selectCatalogItem(next) {
    changeCategory(next.category, { name: next.name, catalogId: next.id });
    setShowCatalog(false);
  }

  return (
    <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-950/65 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor={`${prefix}-name`} className="market-label">
          {labels.itemName} {index + 1}
        </label>
        {canRemove && (
          <button className="market-icon-button" type="button" onClick={onRemove} title={labels.removeItem}>
            <X size={15} aria-hidden="true" />
            <span className="sr-only">{labels.removeItem} {index + 1}</span>
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        {preset && <img src={preset.icon} alt="" width={34} height={34} className="market-item-icon rounded-md" />}
        <input
          id={`${prefix}-name`}
          className={`min-w-0 flex-1 ${inputStyle}`}
          required
          maxLength={LIMITS.itemName}
          value={item.name}
          placeholder={labels.itemPlaceholder}
          onChange={(event) => {
            onChange({ ...item, name: event.target.value, catalogId: "" });
            setShowCatalog(true);
          }}
        />
        <button
          type="button"
          aria-label={labels.itemPlaceholder}
          aria-expanded={showCatalog}
          aria-controls={`${prefix}-suggestions`}
          onClick={() => setShowCatalog(!showCatalog)}
          className="market-icon-button shrink-0"
        >
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      </div>
      {showCatalog && (
        <div
          id={`${prefix}-suggestions`}
          className="mt-2 max-h-44 space-y-1 overflow-y-auto rounded-xl border border-slate-800 p-1"
        >
          {matches.map((option) => (
            <button
              key={option.id}
              type="button"
              className="flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm hover:bg-slate-800"
              onClick={() => selectCatalogItem(option)}
            >
              <img src={option.icon} alt="" width={24} height={24} className="shrink-0 rounded" />
              <span className="min-w-0 flex-1 break-words">{option.name}</span>
              <span className="text-xs text-slate-400">{labels.categories[option.category]}</span>
            </button>
          ))}
          <button
            type="button"
            className="w-full rounded-lg p-2 text-left text-sm text-amber-300 hover:bg-slate-800"
            onClick={() => setShowCatalog(false)}
          >
            {labels.customItem}
          </button>
        </div>
      )}
      <div className={`mt-3 grid gap-2 ${canEnchant
        ? "grid-cols-2 sm:grid-cols-[minmax(0,1fr)_5.5rem_5.5rem]"
        : "grid-cols-[minmax(0,1fr)_5.5rem]"}`}>
        <label className={`market-label min-w-0 ${canEnchant ? "col-span-2 sm:col-span-1" : ""}`}>
          {labels.category}
          <select
            className={inputStyle}
            aria-label={labels.category}
            value={item.category}
            disabled={Boolean(preset)}
            onChange={(event) => changeCategory(event.target.value)}
          >
            {Object.values(ITEM_CATEGORIES).map((value) => (
              <option key={value} value={value}>{labels.categories[value]}</option>
            ))}
          </select>
        </label>
        <label className="market-label">
          {labels.quantity}
          <input
            className={inputStyle}
            type="number"
            min="1"
            max={LIMITS.quantity}
            step="1"
            required
            value={item.quantity}
            onChange={(event) => onChange({ ...item, quantity: event.target.value })}
          />
        </label>
        {canEnchant && (
          <label className="market-label min-w-0">
            {labels.enchant}
            <select
              className={`${inputStyle} market-enchant-select`}
              aria-label={labels.enchant}
              value={item.enchant}
              onChange={(event) => onChange({ ...item, enchant: event.target.value })}
            >
              <option value="">{labels.noEnchant}</option>
              {Array.from({ length: LIMITS.enchant + 1 }, (_, value) => (
                <option key={value} value={value}>+{value}</option>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  );
}
