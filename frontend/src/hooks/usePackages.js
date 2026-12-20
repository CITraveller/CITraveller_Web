import { useAsync } from "./useAsync";
import { packageService } from "../services/packageService";

export function usePackages() {
  return useAsync(() => packageService.list(), []);
}
