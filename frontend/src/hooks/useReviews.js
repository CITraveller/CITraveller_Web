import { useAsync } from "./useAsync";
import { reviewService } from "../services/reviewService";

export function useReviews(params = {}) {
  const key = JSON.stringify(params);
  return useAsync(() => reviewService.list(params), [key]);
}
