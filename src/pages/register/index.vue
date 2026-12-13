<template>
  <div class="h-screen w-full flex flex-col items-center justify-center">
    <Card class="w-1/5">
      <CardHeader>
        <CardTitle> Register </CardTitle>
        <CardDescription> Join Qonsensus today! </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="registration-form"
          name="registration-form"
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
          <VeeField
            v-slot="{ componentField, errors }"
            name="registrationRequest"
          >
            <Field :data-invalid="!!errors.length">
              <FieldLabel class="-mb-1">Password</FieldLabel>
              <Input
                id="registrationRequest-input"
                v-bind="componentField"
                :aria-invalid="!!errors.length"
              />
              <FieldError v-if="errors.length" :errors="errors" />
            </Field>
          </VeeField>
        </form>
      </CardContent>
      <CardFooter>
        <Button type="submit" form="registration-form" class="w-full">
          Register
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

const schema = z.object({
  username: z.string(),
  registrationRequest: z.string(),
} satisfies Record<keyof StartRegistrationDto, z.ZodType>);

const form = useForm({ validationSchema: toTypedSchema(schema) });

const onSubmit = form.handleSubmit((values) => {
  // TODO: create auth service and plug in here.
  console.log(values);
});
</script>

<style scoped></style>
