import { useAsync } from "./useAsync";
import { destinationService } from "../services/destinationService";

export function useInternationalDestinations() {
  return useAsync(() => destinationService.listInternational(1, 100), []);
}
