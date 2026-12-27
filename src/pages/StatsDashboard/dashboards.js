import { BASE_URL } from "../../constants/general";
import { createDashboard } from "../../services/dashboard";

export const dashboards = {
  points: createDashboard(BASE_URL, "points"),
  epic: createDashboard(BASE_URL, "epic"),
};
