import { useAsync } from "./useAsync";
import { destinationService } from "../services/destinationService";

export function useDestinations() {
  return useAsync(() => destinationService.list(), []);
}
