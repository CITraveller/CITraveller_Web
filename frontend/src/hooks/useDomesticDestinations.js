import { useAsync } from "./useAsync";
import { destinationService } from "../services/destinationService";

export function useDomesticDestinations() {
  return useAsync(() => destinationService.listDomestic(1, 100), []);
}
