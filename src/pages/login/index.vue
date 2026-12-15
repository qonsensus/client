<template>
  <div class="h-screen w-full flex flex-col items-center justify-center">
    <Card class="w-5/6 xl:w-3/6 2xl:w-1/4">
      <CardHeader>
        <CardTitle> Login </CardTitle>
        <CardDescription> Join your friends on Qonsensus! </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="login-form"
          name="login-form"
          class="flex flex-col gap-4"
          @submit="onSubmit"
        >
          <VeeField v-slot="{ componentField, errors }" name="username">
            <Field :data-invalid="!!errors.length">
              <FieldLabel class="-mb-1">Username</FieldLabel>
              <Input
                id="username-input"
                v-bind="componentField"
                :aria-invalid="!!errors.length"
              />
              <FieldError v-if="errors.length" :errors="errors" />
            </Field>
          </VeeField>
          <VeeField v-slot="{ componentField, errors }" name="loginRequest">
            <Field :data-invalid="!!errors.length">
              <FieldLabel class="-mb-1">Password</FieldLabel>
              <Input
                id="loginRequest-input"
                type="password"
                v-bind="componentField"
                :aria-invalid="!!errors.length"
              />
              <FieldError v-if="errors.length" :errors="errors" />
            </Field>
          </VeeField>
        </form>
      </CardContent>
      <CardFooter class="flex flex-col gap-3">
        <div class="flex items-center text-muted-foreground text-sm">
          Dont have an account yet?
          <Button variant="link" @click="router.push('/register')">
            Register
          </Button>
        </div>
        <Button type="submit" form="registration-form" class="w-full">
          Login
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>

<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field as VeeField, useForm } from "vee-validate";
import { z } from "zod";
import { StartRegistrationDto } from "@/models/backend-schemas.model";
import { toTypedSchema } from "@vee-validate/zod";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthService } from "@/services/auth";
import { useRouter } from "vue-router";

const router = useRouter();

const schema = z.object({
  username: z.string(),
  registrationRequest: z.string(),
} satisfies Record<keyof StartRegistrationDto, z.ZodType>);

const form = useForm({ validationSchema: toTypedSchema(schema) });

const onSubmit = form.handleSubmit(async (values) => {
  const service = useAuthService();
  return service.startRegistration(values);
});
</script>

<style scoped></style>
