import { LANGUAGES } from "./general";
import { MARKETPLACE_ROUTE, NAV_ITEMS } from "./routes";

export const FEATURE_ANNOUNCEMENTS = [
  {
    id: "marketplace-introduction",
    navigationItem: NAV_ITEMS.MARKETPLACE,
    path: MARKETPLACE_ROUTE,
    copy: {
      [LANGUAGES.UA]: {
        heading: "Що нового",
        title: "Marketplace",
        description: "Розділ для оголошень про купівлю, продаж і обмін ігрових предметів. Оголошення можна шукати "
          + "за назвою предмета й фільтрувати за типом угоди. У картці лота є ціна або умови обміну "
          + "та контакти автора.",
        action: "Перейти до Marketplace",
        close: "Закрити",
      },
      [LANGUAGES.EN]: {
        heading: "What’s new",
        title: "Marketplace",
        description: "A section for listings to buy, sell, and trade in-game items. Search by item name or filter by "
          + "deal type. Each listing shows the price or trade terms and the author’s contact details.",
        action: "Open Marketplace",
        close: "Close",
      },
    },
  },
];

export function getUnseenAnnouncement() {
  return FEATURE_ANNOUNCEMENTS.find(({ id }) => {
    try {
      return window.localStorage.getItem(`announcement:${id}`) !== "seen";
    } catch {
      return true;
    }
  });
}
