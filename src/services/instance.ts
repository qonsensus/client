import { useApiClient } from '@/services/api';
import { string } from 'zod';
import { InstanceDataDto } from '@/models/backend-schemas.model';

export function useInstance() {
  const api = useApiClient();

  async function getInstanceData(url: string): Promise<InstanceDataDto> {
    string().url().parse(url);
    const client = api.base(url);
    return client<InstanceDataDto>('/instance');
  }

  return {
    getInstanceData,
  };
}
