import {
  FinishLoginDto,
  FinishLoginResponseDto,
  FinishRegistrationDto,
  FinishRegistrationResponseDto,
  StartLoginDto,
  StartLoginResponseDto,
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

  async function startLogin(
    data: StartLoginDto,
  ): Promise<FinishLoginResponseDto> {
    const client = await useApiClient().forDefaultInstance();
    const loginRequest = opaque.client.startLogin({
      password: data.startLoginRequest,
    });
    const finalRequest: StartLoginDto = {
      username: data.username,
      startLoginRequest: loginRequest.startLoginRequest,
    };
    const startLoginResponse = await client<StartLoginResponseDto>(
      "auth/start-login",
      {
        method: "POST",
        body: finalRequest,
      },
    );
    const loginResult = opaque.client.finishLogin({
      clientLoginState: loginRequest.clientLoginState,
      loginResponse: startLoginResponse.loginResponse,
      password: data.startLoginRequest,
    });
    if (!loginResult)
      throw new Error("Login failed. No login result could be generated.");
    const finishResponse = await finishLogin({
      finishLoginRequest: loginResult?.finishLoginRequest,
      username: data.username,
    });
    if (finishResponse.sessionToken !== loginResult?.sessionKey)
      throw new Error(
        "Server and client generated different session tokens. Login aborted.",
      );
    return finishResponse;
  }

  async function finishLogin(
    data: FinishLoginDto,
  ): Promise<FinishLoginResponseDto> {
    const client = await useApiClient().forDefaultInstance();
    return client<FinishLoginResponseDto>("auth/finish-login", {
      method: "POST",
      body: data,
    });
  }

  return {
    startRegistration,
    startLogin,
  };
}
