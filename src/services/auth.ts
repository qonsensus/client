import {
  FinishRegistrationDto,
  FinishRegistrationResponseDto,
  StartRegistrationDto,
  StartRegistrationResponseDto,
} from "@/models/backend-schemas.model";
import { useApiClient } from "@/services/api";
import * as opaque from "@serenity-kit/opaque";

export function useAuthService() {
  async function startRegistration(
    data: StartRegistrationDto,
  ): Promise<FinishRegistrationResponseDto> {
    const client = await useApiClient().forDefaultInstance();
    const registrationRequest = opaque.client.startRegistration({
      password: data.registrationRequest,
    });
    const finalRequest: StartRegistrationDto = {
      username: data.username,
      registrationRequest: registrationRequest.registrationRequest,
    };
    const startResponse = await client<StartRegistrationResponseDto>(
      "auth/start-registration",
      {
        method: "POST",
        body: finalRequest,
      },
    );
    const { registrationRecord } = opaque.client.finishRegistration({
      clientRegistrationState: registrationRequest.clientRegistrationState,
      password: data.registrationRequest,
      registrationResponse: startResponse.registrationResponse,
    });
    return await finishRegistration({
      username: data.username,
      registrationToken: startResponse.registrationToken,
      registrationRecord,
    });
  }

  async function finishRegistration(
    data: FinishRegistrationDto,
  ): Promise<FinishRegistrationResponseDto> {
    const client = await useApiClient().forDefaultInstance();
    return client<FinishRegistrationResponseDto>("auth/finish-registration", {
      method: "POST",
      body: data,
    });
  }

  return {
    startRegistration,
  };
}
