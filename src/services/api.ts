import { useAppConfigStore } from "@/stores/app-config";
import { $Fetch, FetchOptions, ofetch } from "ofetch";
import { IpcWindow } from "@/preload";

export function useApiClient() {
  const appConfigStore = useAppConfigStore();

  function base(url: string, opts?: Omit<FetchOptions, "baseURL">): $Fetch {
    const defaultHeaders = {
      "Content-Type": "application/json",
    };
    const headers = {
      ...defaultHeaders,
      ...(opts?.headers ?? {}),
    };
    return ofetch.create({
      baseURL: url,
      headers,
      ...opts,
    });
  }

  async function forDefaultInstance(
    authenticated: boolean = false,
  ): Promise<$Fetch> {
    const defaultInstance = await appConfigStore.getDefaultInstance();
    if (!defaultInstance)
      throw new Error("No instances found please add an instance first.");
    if (!authenticated) return base(defaultInstance.url);
    const token = await (window as unknown as IpcWindow).token.get(
      defaultInstance.id,
    );
    if (!token) return base(defaultInstance.url);
    return base(defaultInstance.url, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  return {
    base,
    forDefaultInstance,
  };
}
