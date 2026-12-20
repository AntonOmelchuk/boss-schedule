import ancientAdenaIcon from "../../assets/loot/misc/ancientAdena.png";
import secretBookIcon from "../../assets/loot/misc/secretBookOfGiants.webp";
import { BOSS_ICONS, EPIC_COLORS } from "../../constants/general";
import { LOOT_CATEGORIES, LOOT_PRESETS } from "../../constants/lootItems";

export const LISTING_TYPES = { SELL: "sell", BUY: "buy", TRADE: "trade" };
export const PRICE_MODES = { FIXED: "fixed", NEGOTIABLE: "negotiable" };
export const CURRENCIES = { ADENA: "Adena", GB: "GB" };
export const ADENA_PER_KK = 1_000_000;
export const MAX_KK_FRACTION_DIGITS = 6;
export const ADENA_PER_GB = 500_000_000;
export const MAX_GB_FRACTION_DIGITS = 2;
const MIN_GB = 0.01;
export const LISTING_SORT = { NEWEST: "newest", PRICE_ASC: "priceAsc", PRICE_DESC: "priceDesc" };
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
  enchant: 16,
  contact: 64,
  description: 800,
  tradeTerms: 500,
  minAdena: ADENA_PER_KK,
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
  { id: "ancient_adena", name: "Ancient Adena", category: ITEM_CATEGORIES.OTHER, icon: ancientAdenaIcon },
  { id: "secret_book_of_giants", name: "Secret Book of Giants", category: ITEM_CATEGORIES.OTHER, icon: secretBookIcon },
  ...LOOT_PRESETS.map(({ id, name, icon, category, set }) => ({
    id, name, icon, set, category: lootCategories[category] || ITEM_CATEGORIES.OTHER,
  })),
];

const catalogById = new Map(MARKET_CATALOG.map((item) => [item.id, item]));

export function findCatalogItem(id) {
  return catalogById.get(id);
}

export function getItemCategory(item) {
  return item.category || findCatalogItem(item.catalogId)?.category || ITEM_CATEGORIES.OTHER;
}

export function supportsEnchant(category) {
  return Object.values(ITEM_CATEGORIES).includes(category) && category !== ITEM_CATEGORIES.OTHER;
}

export function normalizeSearch(value) {
  if (typeof value !== "string") return "";
  return value.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ");
}

export function matchesCatalogItem(item, term) {
  return [item.name, item.set, item.id.replaceAll("_", " ")]
    .some((value) => normalizeSearch(value).includes(term));
}

export function filterListings(listings, { itemQuery, authorQuery, quickQuery, type, category }) {
  const itemTerm = normalizeSearch(itemQuery);
  const authorTerm = normalizeSearch(authorQuery);
  const quickTerm = normalizeSearch(quickQuery);
  return listings.filter((listing) => {
    if (type && listing.type !== type) return false;
    const contacts = listing.contacts || {};
    const names = [contacts.game, contacts.discord, contacts.telegram];
    const items = Object.values(listing.items || {}).filter((item) => !category || getItemCategory(item) === category);
    if (category && !items.length) return false;

    const matchesAuthor = (term) => !term || names.some((name) => normalizeSearch(name).includes(term));
    const matchesItem = (term) => !term || items.some((item) => {
      const name = normalizeSearch(item.name);
      const preset = findCatalogItem(item.catalogId);
      return name.includes(term) ||
        (preset && name === normalizeSearch(preset.name) && matchesCatalogItem(preset, term));
    });
    return matchesAuthor(authorTerm) && matchesItem(itemTerm) && (matchesItem(quickTerm) || matchesAuthor(quickTerm));
  });
}

function getPriceInAdena(listing) {
  const { price, type } = listing;
  if (type === LISTING_TYPES.TRADE || price?.mode !== PRICE_MODES.FIXED) {
    return null;
  }
  const { amount, currency } = price;
  if (currency === CURRENCIES.ADENA) return Number.isSafeInteger(amount) && amount > 0 ? BigInt(amount) : null;
  if (currency !== CURRENCIES.GB || !isValidGb(amount)) return null;
  const [whole, fraction = "0"] = String(amount).split(".");
  const rate = BigInt(ADENA_PER_GB);
  return BigInt(whole) * rate + BigInt(fraction) * rate / (10n ** BigInt(fraction.length));
}

export function getPublicationTime(listing) {
  return Number.isFinite(listing.publishedAt) &&
    listing.publishedAt >= listing.createdAt && listing.publishedAt <= 8.64e15
    ? listing.publishedAt : listing.createdAt;
}

function newestFirst(first, second) {
  return getPublicationTime(second) - getPublicationTime(first);
}

export function sortListings(listings, sort) {
  if (sort === LISTING_SORT.NEWEST) {
    return [...listings].sort(newestFirst);
  }

  const direction = sort === LISTING_SORT.PRICE_DESC ? -1 : 1;
  return listings.map((listing) => ({ listing, price: getPriceInAdena(listing) }))
    .sort((first, second) => {
      if (first.price === second.price) return newestFirst(first.listing, second.listing);
      if (first.price === null) return 1;
      if (second.price === null) return -1;
      return first.price < second.price ? -direction : direction;
    })
    .map(({ listing }) => listing);
}

export function newItem(item = {}) {
  return {
    rowId: crypto.randomUUID(),
    name: item.name || "",
    category: getItemCategory(item),
    catalogId: item.catalogId || "",
    quantity: String(item.quantity ?? 1),
    enchant: String(item.enchant ?? ""),
  };
}

export function createListingDraft(listing, user) {
  const price = listing?.price;
  const amount = price?.currency === CURRENCIES.ADENA ? price.amount / ADENA_PER_KK : price?.amount;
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
    priceMode: price?.mode || PRICE_MODES.NEGOTIABLE,
    amount: String(price?.amount == null ? "" : amount),
    currency: price?.currency || CURRENCIES.GB,
  };
}

function parseWholeNumber(value) {
  const digits = String(value).replace(/\s/gu, "");
  return /^\d+$/.test(digits) ? Number(digits) : NaN;
}

function parseAdenaKK(value) {
  const match = /^(\d+)(?:[.,](\d+))?(?:\s*(?:kk|кк))?$/iu.exec(value.trim());
  if (!match || match[2]?.length > MAX_KK_FRACTION_DIGITS) return NaN;
  const [, millions, fraction = ""] = match;
  return Number(millions) * ADENA_PER_KK + Number(fraction.padEnd(MAX_KK_FRACTION_DIGITS, "0"));
}

function isValidGb(amount) {
  return Number.isFinite(amount) && amount >= MIN_GB && amount <= Number.MAX_SAFE_INTEGER;
}

function parseGb(value) {
  const normalized = value.replace(/\s/gu, "").replace(",", ".");
  if (!/^\d+(?:\.\d{1,2})?$/u.test(normalized)) return NaN;
  const [whole, fraction = ""] = normalized.split(".");
  const digits = fraction.replace(/0+$/u, "");
  const canonical = `${BigInt(whole)}${digits ? `.${digits}` : ""}`;
  const amount = Number(normalized);
  return String(amount) === canonical ? amount : NaN;
}

export function prepareListing(draft) {
  const contacts = Object.fromEntries(
    Object.entries(draft.contacts)
      .map(([type, value]) => [type, value.trim()])
      .filter(([, value]) => value),
  );
  if (!Object.keys(contacts).length) return { error: "contactRequired" };
  if (Object.values(contacts).some((value) => value.length > LIMITS.contact)) return { error: "invalidContact" };

  const items = draft.items.map((item) => {
    const { name, quantity, catalogId, enchant } = item;
    const category = getItemCategory(item);
    return {
      name: name.trim(),
      quantity: parseWholeNumber(quantity),
      category,
      ...(findCatalogItem(catalogId) ? { catalogId } : {}),
      ...(supportsEnchant(category) && enchant !== "" && enchant != null ? { enchant: parseWholeNumber(enchant) } : {}),
    };
  });
  const invalidItems = !items.length || items.length > LIMITS.items || items.some((item) =>
    !item.name || item.name.length > LIMITS.itemName || !Number.isInteger(item.quantity) ||
    item.quantity < 1 || item.quantity > LIMITS.quantity,
  );
  if (invalidItems) return { error: "invalidItems" };
  if (items.some(({ enchant }) => enchant !== undefined &&
    (!Number.isInteger(enchant) || enchant < 0 || enchant > LIMITS.enchant))) {
    return { error: "invalidEnchant" };
  }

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
    const isAdena = draft.currency === CURRENCIES.ADENA;
    const amount = isAdena ? parseAdenaKK(draft.amount) : parseGb(draft.amount);
    const valid = isAdena
      ? Number.isSafeInteger(amount) && amount >= LIMITS.minAdena && amount <= LIMITS.maxAdena
      : isValidGb(amount);
    if (!valid) {
      return { error: isAdena ? "invalidAdena" : "invalidGb" };
    }
    payload.price = { ...payload.price, amount, currency: draft.currency };
  }

  return { payload };
}
