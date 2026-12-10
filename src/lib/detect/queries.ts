import { queryOptions } from "@tanstack/react-query";
import { getDashboard } from "../detect.functions";

// Polled so the agent log and matches update live while agents work.
export const dashboardQuery = queryOptions({
  queryKey: ["dashboard"],
  queryFn: () => getDashboard(),
  refetchInterval: 3000,
});
