import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Copy,
  Gem,
  Package,
  Pencil,
  Shield,
  Swords,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import { findCatalogItem, ITEM_CATEGORIES, LISTING_TYPES, PRICE_MODES } from "../marketplace";

const categoryIcons = {
  [ITEM_CATEGORIES.WEAPON]: Swords,
  [ITEM_CATEGORIES.ARMOR]: Shield,
  [ITEM_CATEGORIES.JEWELRY]: Gem,
  [ITEM_CATEGORIES.EPIC]: Gem,
  [ITEM_CATEGORIES.OTHER]: Package,
};
const typeIcons = {
  [LISTING_TYPES.SELL]: ArrowUpFromLine,
  [LISTING_TYPES.BUY]: ArrowDownToLine,
  [LISTING_TYPES.TRADE]: ArrowLeftRight,
};

function ListingItem({ item, labels }) {
  const preset = findCatalogItem(item.catalogId);
  const category = preset?.category || item.category;
  const Icon = categoryIcons[category] || Package;

  return (
    <li
      className="market-card-item"
      data-category={category}
      style={preset?.color ? { "--item-accent": preset.color } : undefined}
    >
      <div className="market-item-glyph">
        {preset ? (
          <img src={preset.icon} alt="" width={36} height={36} className="market-item-icon" />
        ) : <Icon size={21} aria-hidden="true" />}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold wrap-anywhere text-slate-100">{item.name}</h3>
        <p className="mt-0.5 text-xs text-slate-400">{labels.categories[category]}</p>
      </div>
      {item.quantity > 1 && (
        <span aria-label={`${labels.quantity}: ${item.quantity}`} className="market-quantity">
          ×{item.quantity}
        </span>
      )}
    </li>
  );
}

async function copyContact(value, labels) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(labels.copied);
  } catch {
    toast.error(labels.copyError);
  }
}

export default function ListingCard({ listing, labels, locale, owned, onEdit, onDelete }) {
  const TypeIcon = typeIcons[listing.type];
  const isTrade = listing.type === LISTING_TYPES.TRADE;
  const fixedPrice = listing.price?.mode === PRICE_MODES.FIXED;
  const items = Object.values(listing.items);
  const categories = new Set(items.map((item) => item.category));
  const category = categories.size === 1 ? items[0].category : ITEM_CATEGORIES.OTHER;
  const displayDate = new Intl.DateTimeFormat(locale, { dateStyle: "medium" })
    .format(new Date(listing.createdAt));
  const amount = fixedPrice ? new Intl.NumberFormat(locale).format(listing.price.amount) : "";
  const dealLabel = isTrade ? labels.tradeTerms : listing.type === LISTING_TYPES.BUY ? labels.budget : labels.price;

  return (
    <article data-category={category} className="market-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="market-type-badge" data-type={listing.type}>
          <TypeIcon size={14} aria-hidden="true" />{labels.types[listing.type]}
        </span>
        <div className="flex items-center gap-2">
          <time className="text-xs text-slate-400" dateTime={new Date(listing.createdAt).toISOString()}>
            {displayDate}
          </time>
          {owned && (
            <>
              <button
                type="button"
                aria-label={labels.edit}
                title={labels.edit}
                className="market-icon-button"
                onClick={onEdit}
              >
                <Pencil size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={labels.delete}
                title={labels.delete}
                className="market-icon-button"
                onClick={onDelete}
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
      <ul aria-label={labels.items} className="grid min-w-0 gap-2">
        {items.map((item, index) => <ListingItem key={index} item={item} labels={labels} />)}
      </ul>
      <div className="market-deal">
        <p className="text-xs font-semibold text-slate-400">{dealLabel}</p>
        {isTrade ? (
          <p className="whitespace-pre-line wrap-anywhere text-sm font-bold text-slate-100">
            {listing.tradeTerms || labels.openOffers}
          </p>
        ) : (
          <p className="text-lg font-extrabold text-slate-100">
            {fixedPrice
              ? <>{amount} <span className="text-sm text-amber-300">{listing.price.currency}</span></>
              : labels.negotiable}
          </p>
        )}
      </div>
      {listing.description && (
        <p className="whitespace-pre-line wrap-anywhere text-sm text-slate-300">{listing.description}</p>
      )}
      <dl className="mt-auto space-y-1 border-t border-slate-800 pt-2">
        {Object.entries(labels.contacts).map(([field, label]) => {
          const value = listing.contacts[field];
          if (!value) return null;
          return (
            <div key={field} className="flex items-center gap-2">
              <dt className="min-w-22 text-xs text-slate-400">{label}</dt>
              <dd className="min-w-0 flex-1 wrap-anywhere text-sm font-medium text-slate-200">{value}</dd>
              <dd>
                <button
                  type="button"
                  title={`${labels.copy} ${label}`}
                  aria-label={`${labels.copy} ${label}`}
                  className="market-icon-button"
                  onClick={() => copyContact(value, labels)}
                >
                  <Copy size={14} aria-hidden="true" />
                </button>
              </dd>
            </div>
          );
        })}
      </dl>
    </article>
  );
}
