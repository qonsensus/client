import { useAppConfigStore } from '@/stores/app-config';
import { $Fetch, FetchOptions, ofetch } from 'ofetch';

export function useApiClient() {
  const appConfigStore = useAppConfigStore();

  function base(url: string, opts?: Omit<FetchOptions, 'baseURL'>): $Fetch {
    return ofetch.create({
      baseURL: url,
      headers: {
        'Content-Type': 'application/json',
      },
      ...opts,
    });
  }

  async function forDefaultInstance(): Promise<$Fetch> {
    const defaultInstance = await appConfigStore.getDefaultInstance();
    if (!defaultInstance)
      throw new Error('No instances found please add an instance first.');
    return base(defaultInstance.url);
  }

  return {
    base,
    forDefaultInstance,
  };
}
