import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  ChevronDown,
  Copy,
  ExternalLink,
  Gem,
  Link2,
  Package,
  Pencil,
  RefreshCw,
  Shield,
  Swords,
  Trash2,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import toast from "react-hot-toast";

import { BREAKPOINTS } from "../../../constants/general";
import { MARKETPLACE_ROUTE } from "../../../constants/routes";
import { getContactLink } from "../contactLinks";
import {
  ADENA_PER_KK,
  CURRENCIES,
  findCatalogItem,
  getItemCategory,
  getPublicationTime,
  ITEM_CATEGORIES,
  LISTING_TYPES,
  MAX_GB_FRACTION_DIGITS,
  MAX_KK_FRACTION_DIGITS,
  PRICE_MODES,
} from "../marketplace";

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
  const category = getItemCategory(item);
  const Icon = categoryIcons[category] || Package;
  const presetColor = preset?.category === category ? preset.color : undefined;

  return (
    <li
      className="market-card-item"
      data-category={category}
      style={presetColor ? { "--item-accent": presetColor } : undefined}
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
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        {Number.isInteger(item.enchant) && (
          <span className="market-enchant" aria-label={`${labels.enchant} +${item.enchant}`}>
            +{item.enchant}
          </span>
        )}
        {item.quantity > 1 && (
          <span aria-label={`${labels.quantity}: ${item.quantity}`} className="market-quantity">
            ×{item.quantity}
          </span>
        )}
      </div>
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

export default function ListingCard({
  listing, labels, locale, now, owned, moderator = false, isLast,
  refreshing, refreshDisabled, onRefresh, onEdit, onDelete,
}) {
  const [contactsOpen, setContactsOpen] = useState(false);
  const contactsId = useId();
  const contactsRef = useRef(null);
  const contactsButtonRef = useRef(null);
  const contactsPanelRef = useRef(null);
  const TypeIcon = typeIcons[listing.type];
  const isTrade = listing.type === LISTING_TYPES.TRADE;
  const fixedPrice = listing.price?.mode === PRICE_MODES.FIXED;
  const isAdena = listing.price?.currency === CURRENCIES.ADENA;
  const items = Object.values(listing.items);
  const categories = new Set(items.map(getItemCategory));
  const category = categories.size === 1 ? getItemCategory(items[0]) : ITEM_CATEGORIES.OTHER;
  const publicationDate = new Date(getPublicationTime(listing));
  const today = new Date(now);
  const yesterday = new Date(now);
  yesterday.setDate(today.getDate() - 1);
  const day = publicationDate.toDateString();
  const dateLabel = day === today.toDateString() ? labels.today : day === yesterday.toDateString()
    ? labels.yesterday : publicationDate.toLocaleDateString(locale, { month: "short", day: "numeric" });
  const timeLabel = publicationDate.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const displayDate = dateLabel + " · " + timeLabel;
  const canRefresh = now - publicationDate.getTime() >= 86_400_000;
  const priceFormatter = new Intl.NumberFormat(
    locale, isAdena
      ? { useGrouping: false, maximumFractionDigits: MAX_KK_FRACTION_DIGITS }
      : { maximumFractionDigits: MAX_GB_FRACTION_DIGITS },
  );
  const amount = fixedPrice ? priceFormatter.format(listing.price.amount / (isAdena ? ADENA_PER_KK : 1)) : "";
  const dealLabel = isTrade ? labels.tradeTerms : labels.price;

  useEffect(() => {
    if (!contactsOpen) return;

    function closeOnOutsidePress(event) {
      if (!contactsRef.current?.contains(event.target)) setContactsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [contactsOpen]);

  useEffect(() => {
    if (!contactsOpen || window.matchMedia(BREAKPOINTS.IS_DESKTOP).matches) return;

    const frame = requestAnimationFrame(() => {
      const panel = contactsPanelRef.current;
      if (!panel) return;
      const viewportBottom = window.visualViewport
        ? window.visualViewport.offsetTop + window.visualViewport.height
        : window.innerHeight;
      const clearance = Number.parseFloat(getComputedStyle(panel).scrollMarginBlockEnd) || 0;
      const bounds = panel.getBoundingClientRect();
      const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      if (bounds.top < headerBottom) {
        panel.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      } else if (bounds.bottom > viewportBottom - clearance) {
        panel.scrollIntoView({ block: "end", inline: "nearest", behavior: "instant" });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [contactsOpen]);

  async function copyListingLink() {
    const url = new URL(MARKETPLACE_ROUTE, window.location.origin);
    url.searchParams.set("listing", listing.id);
    try {
      await navigator.clipboard.writeText(url.href);
      toast.success(labels.listingLinkCopied);
    } catch {
      toast.error(labels.listingLinkError);
    }
  }

  function handleContactsKeyDown(event) {
    if (event.key !== "Escape" || !contactsOpen) return;
    event.stopPropagation();
    contactsButtonRef.current?.focus();
    setContactsOpen(false);
  }

  return (
    <article data-category={category} className="market-card">
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="market-type-badge" data-type={listing.type}>
            <TypeIcon size={14} aria-hidden="true" />{labels.types[listing.type]}
          </span>
          <time
            aria-label={`${labels.publishedAt} ${displayDate}`}
            className="min-w-0 text-xs text-slate-400"
            dateTime={publicationDate.toISOString()}
          >
            {displayDate}
          </time>
        </div>
        <div className="market-card-actions flex shrink-0 items-center gap-0.5">
          <button type="button" aria-label={labels.shareListing} title={labels.shareListing}
            className="market-icon-button" onClick={copyListingLink}>
            <Link2 size={15} aria-hidden="true" />
          </button>
          {(owned || moderator) && (
            <>
              {(canRefresh || moderator) && <button
                type="button"
                aria-label={labels.refreshPublication}
                title={labels.refreshPublication}
                className="market-icon-button"
                disabled={refreshDisabled}
                onClick={onRefresh}
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "motion-safe:animate-spin" : undefined}
                  aria-hidden="true"
                />
              </button>}
              <button
                type="button"
                aria-label={labels.edit}
                title={labels.edit}
                className="market-icon-button"
                disabled={moderator && refreshDisabled}
                onClick={onEdit}
              >
                <Pencil size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={labels.delete}
                title={labels.delete}
                className="market-icon-button"
                disabled={moderator && refreshDisabled}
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
              ? (
                <>
                  {amount}{isAdena ? "KK" : ""}{" "}
                  <span className="text-sm text-amber-300">{listing.price.currency}</span>
                </>
              )
              : labels.negotiable}
          </p>
        )}
      </div>
      {listing.description && (
        <p className="whitespace-pre-line wrap-anywhere text-sm text-slate-300">{listing.description}</p>
      )}
      <div
        ref={contactsRef}
        className="market-contacts mt-auto"
        data-expand-up={isLast ? "true" : undefined}
        onKeyDown={handleContactsKeyDown}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setContactsOpen(false);
        }}
      >
        <button
          ref={contactsButtonRef}
          type="button"
          className="market-secondary market-contacts-toggle w-full"
          aria-controls={contactsId}
          aria-expanded={contactsOpen}
          onClick={() => setContactsOpen((open) => !open)}
        >
          {labels.contactDetails}
          <ChevronDown className="market-contact-caret" size={16} aria-hidden="true" />
        </button>
        <dl ref={contactsPanelRef} id={contactsId} className="market-contact-panel space-y-1" inert={!contactsOpen}>
          {Object.entries(labels.contacts).map(([field, label]) => {
            const value = listing.contacts[field];
            if (!value) return null;
            const href = getContactLink(field, value, listing.ownerUid);
            return (
              <div key={field} className="flex items-center gap-2">
                <dt className="min-w-20 text-xs text-slate-400">{label}</dt>
                <dd className="min-w-0 flex-1 wrap-anywhere text-sm font-medium text-slate-200">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={labels.contactActions[field]}
                      className="inline-flex max-w-full items-center gap-1.5 text-amber-300 hover:underline"
                    >
                      <span className="min-w-0 wrap-anywhere">{value}</span>
                      <ExternalLink className="shrink-0" size={13} aria-hidden="true" />
                    </a>
                  ) : value}
                </dd>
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
      </div>
    </article>
  );
}
