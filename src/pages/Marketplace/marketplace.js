import { BOSS_ICONS, EPIC_COLORS } from "../../constants/general";
import { LOOT_CATEGORIES, LOOT_PRESETS } from "../../constants/lootItems";

export const LISTING_TYPES = { SELL: "sell", BUY: "buy", TRADE: "trade" };
export const PRICE_MODES = { FIXED: "fixed", NEGOTIABLE: "negotiable" };
export const CURRENCIES = { ADENA: "Adena", GB: "GB" };
export const ITEM_CATEGORIES = {
  WEAPON: "weapon",
  ARMOR: "armor",
  JEWELRY: "jewelry",
  EPIC: "epic",
  OTHER: "other",
};

export const LIMITS = {
  items: 10,
  itemName: 100,
  quantity: 9999,
  contact: 64,
  description: 800,
  tradeTerms: 500,
  minAdena: 1_000_000,
  maxAdena: 2_000_000_000,
};

const lootCategories = {
  [LOOT_CATEGORIES.WEAPON_S]: ITEM_CATEGORIES.WEAPON,
  [LOOT_CATEGORIES.WEAPON_A_TOP]: ITEM_CATEGORIES.WEAPON,
  [LOOT_CATEGORIES.WEAPON_A]: ITEM_CATEGORIES.WEAPON,
  [LOOT_CATEGORIES.ARMOR_S]: ITEM_CATEGORIES.ARMOR,
  [LOOT_CATEGORIES.ARMOR_A]: ITEM_CATEGORIES.ARMOR,
  [LOOT_CATEGORIES.JEWELRY]: ITEM_CATEGORIES.JEWELRY,
};

const epicCatalog = [
  ["queen_ant", "Ring of Queen Ant", "Queen Ant"],
  ["core", "Ring of Core", "Core"],
  ["orfen", "Earring of Orfen", "Orfen"],
  ["zaken", "Zaken's Earring", "Zaken"],
  ["baium", "Ring of Baium", "Baium"],
  ["frintezza", "Frintezza's Necklace", "Frintezza"],
  ["antharas", "Antharas' Earring", "Antharas"],
  ["valakas", "Valakas' Necklace", "Valakas"],
].map(([id, name, boss]) => ({
  id: `epic_${id}`,
  name,
  category: ITEM_CATEGORIES.EPIC,
  icon: BOSS_ICONS[boss],
  color: EPIC_COLORS[boss],
}));

export const MARKET_CATALOG = [
  ...epicCatalog,
  ...LOOT_PRESETS.map(({ id, name, icon, category, set }) => ({
    id, name, icon, set, category: lootCategories[category] || ITEM_CATEGORIES.OTHER,
  })),
];

const catalogById = new Map(MARKET_CATALOG.map((item) => [item.id, item]));

export function findCatalogItem(id) {
  return catalogById.get(id);
}

export function normalizeSearch(value) {
  if (typeof value !== "string") return "";
  return value.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ");
}

export function matchesCatalogItem(item, term) {
  return [item.name, item.set, item.id.replaceAll("_", " ")]
    .some((value) => normalizeSearch(value).includes(term));
}

export function filterListings(listings, { itemQuery, authorQuery, type }) {
  const itemTerm = normalizeSearch(itemQuery);
  const authorTerm = normalizeSearch(authorQuery);
  return listings.filter((listing) => {
    if (type && listing.type !== type) return false;
    const contacts = listing.contacts || {};
    const matchesAuthor = !authorTerm || [contacts.game, contacts.discord, contacts.telegram]
      .some((name) => normalizeSearch(name).includes(authorTerm));
    const matchesItem = !itemTerm || Object.values(listing.items || {}).some((item) => {
      const preset = findCatalogItem(item.catalogId);
      return normalizeSearch(item.name).includes(itemTerm) || (preset && matchesCatalogItem(preset, itemTerm));
    });
    return matchesAuthor && matchesItem;
  });
}

export function newItem(item = {}) {
  return {
    rowId: crypto.randomUUID(),
    name: item.name || "",
    category: item.category || ITEM_CATEGORIES.OTHER,
    catalogId: item.catalogId || "",
    quantity: String(item.quantity ?? 1),
  };
}

export function createListingDraft(listing, user) {
  return {
    type: listing?.type || LISTING_TYPES.SELL,
    items: listing ? Object.values(listing.items).map(newItem) : [newItem()],
    contacts: listing ? {
      game: listing.contacts.game || "",
      discord: listing.contacts.discord || "",
      telegram: listing.contacts.telegram || "",
    } : {
      game: user?.char_name || "",
      discord: user?.username || "",
      telegram: typeof user?.telegram === "string" ? user.telegram : "",
    },
    description: listing?.description || "",
    tradeTerms: listing?.tradeTerms || "",
    priceMode: listing?.price?.mode || PRICE_MODES.NEGOTIABLE,
    amount: String(listing?.price?.amount ?? ""),
    currency: listing?.price?.currency || CURRENCIES.ADENA,
  };
}

function parseWholeNumber(value) {
  const digits = String(value).replace(/\s/gu, "");
  return /^\d+$/.test(digits) ? Number(digits) : NaN;
}

export function prepareListing(draft) {
  const contacts = Object.fromEntries(
    Object.entries(draft.contacts)
      .map(([type, value]) => [type, value.trim()])
      .filter(([, value]) => value),
  );
  if (!Object.keys(contacts).length) return { error: "contactRequired" };
  if (Object.values(contacts).some((value) => value.length > LIMITS.contact)) return { error: "invalidContact" };

  const items = draft.items.map(({ name, quantity, category, catalogId }) => ({
    name: name.trim(),
    quantity: parseWholeNumber(quantity),
    category,
    ...(findCatalogItem(catalogId) ? { catalogId } : {}),
  }));
  const invalidItems = !items.length || items.length > LIMITS.items || items.some((item) =>
    !item.name || item.name.length > LIMITS.itemName || !Number.isInteger(item.quantity) ||
    item.quantity < 1 || item.quantity > LIMITS.quantity,
  );
  if (invalidItems) return { error: "invalidItems" };

  const isTrade = draft.type === LISTING_TYPES.TRADE;
  const payload = {
    type: draft.type,
    items: Object.fromEntries(items.map((item, index) => [String(index), item])),
    contacts,
    description: draft.description.trim() || null,
    tradeTerms: isTrade ? draft.tradeTerms.trim() || null : null,
    price: isTrade ? null : { mode: draft.priceMode },
  };

  if (!isTrade && draft.priceMode === PRICE_MODES.FIXED) {
    const amount = parseWholeNumber(draft.amount);
    const isAdena = draft.currency === CURRENCIES.ADENA;
    const min = isAdena ? LIMITS.minAdena : 1;
    if (!Number.isSafeInteger(amount) || amount < min || (isAdena && amount > LIMITS.maxAdena)) {
      return { error: isAdena ? "invalidAdena" : "invalidGb" };
    }
    payload.price = { ...payload.price, amount, currency: draft.currency };
  }

  return { payload };
}
