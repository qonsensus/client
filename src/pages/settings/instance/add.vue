<template>
  <div class="w-full h-full flex flex-col items-center justify-center">
    <Card class="w-4/5 xl:w-2/5 2xl:w-2/8">
      <CardHeader>
        <CardTitle>Add instance</CardTitle>
        <CardDescription>Connect to a new Qonsensus instance</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="instance-add-form"
          class="flex flex-col gap-4"
          @submit="onSubmit"
        >
          <VeeField v-slot="{ componentField, errors }" name="fullUrl">
            <Field :data-invalid="!!errors.length">
              <FieldLabel>Instance URL</FieldLabel>
              <Input
                id="fullUrl-input"
                v-bind="componentField"
                :aria-invalid="!!errors.length"
              />
              <FieldError v-if="errors.length" :errors="errors" />
            </Field>
          </VeeField>
          <VeeField v-slot="{ componentField, errors }" name="id">
            <Field :data-invalid="!!errors.length">
              <FieldLabel>ID</FieldLabel>
              <Input
                id="id-input"
                disabled
                v-bind="componentField"
                :aria-invalid="!!errors.length"
              />
              <FieldError v-if="errors.length" :errors="errors" />
            </Field>
          </VeeField>
          <VeeField v-slot="{ componentField, errors }" name="name">
            <Field :data-invalid="!!errors.length">
              <FieldLabel>Name</FieldLabel>
              <Input
                id="name-input"
                disabled
                v-bind="componentField"
                :aria-invalid="!!errors.length"
              />
              <FieldError v-if="errors.length" :errors="errors" />
            </Field>
          </VeeField>
        </form>
      </CardContent>
      <CardFooter class="w-full flex justify-end">
        <Button type="submit" form="instance-add-form"
          >Add Instance <Plus
        /></Button>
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
import { useForm, Field as VeeField } from "vee-validate";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { boolean, number, string, z } from "zod";
import { toTypedSchema } from "@vee-validate/zod";
import { Button } from "@/components/ui/button";
import { Plus } from "@lucide/vue";
import { useRouter } from "vue-router";
import { useAppConfigStore } from "@/stores/app-config";
import { InstanceDataDto } from "@/models/backend-schemas.model";
import { useInstanceService } from "@/services/instance";
import { watchDebounced } from "@vueuse/core";

const router = useRouter();
const appConfigStore = useAppConfigStore();
const instanceService = useInstanceService();

const schema = z.object({
  name: string(),
  id: string().uuid(),
  tls: boolean(),
  host: string(),
  port: number(),
  fullUrl: string().url(),
} satisfies Record<keyof InstanceDataDto, z.ZodType>);

const form = useForm({
  validationSchema: toTypedSchema(schema),
});

const onSubmit = form.handleSubmit(async (values) => {
  await appConfigStore
    .addInstance(values)
    .then(() => router.push("/home/friends"))
    .catch((error) => {
      form.setFieldError("fullUrl", error);
      return;
    });
});

watchDebounced(() => form.values.fullUrl, fetchInstanceData, { debounce: 750 });

async function fetchInstanceData(newUrl?: string, oldUrl?: string) {
  if (!(await form.validateField("fullUrl")).valid || newUrl === oldUrl) return;
  try {
    const instanceData = await instanceService.getInstanceData(
      form.values.fullUrl!,
    );
    form.setValues(instanceData);
    return;
  } catch {
    form.setFieldError("fullUrl", "No instance running on this URL.");
    return;
  }
}
</script>
