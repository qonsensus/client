<template>
  <div class="w-full h-full flex flex-col items-center justify-center">
    <form @submit="onSubmit" class="w-4/5 xl:w-2/5 2xl:w-2/8">
      <Card class="w-full">
        <CardHeader>
          <CardTitle>Add instance</CardTitle>
          <CardDescription>Connect to a new Qonsensus instance</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-4">
          <VeeField v-slot="{ componentField, errors }" name="fullUrl">
            <Field :data-invalid="!!errors.length">
              <FieldLabel>Instance URL</FieldLabel>
              <div class="flex gap-2">
                <Input
                  id="instanceUrl"
                  v-bind="componentField"
                  :aria-invalid="!!errors.length"
                  @keydown.enter.stop.prevent="fetchInstanceData()"
                />
                <Button>Connect</Button>
              </div>
              <FieldError v-if="errors.length" :errors="errors" />
            </Field>
          </VeeField>
          <VeeField v-slot="{ componentField, errors }" name="id">
            <Field :data-invalid="!!errors.length">
              <FieldLabel>ID</FieldLabel>
              <Input
                disabled
                id="instanceUrl"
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
                disabled
                id="instanceUrl"
                v-bind="componentField"
                :aria-invalid="!!errors.length"
              />
              <FieldError v-if="errors.length" :errors="errors" />
            </Field>
          </VeeField>
        </CardContent>
        <CardFooter class="w-full flex justify-end">
          <Button type="submit">Add Instance <Plus /></Button>
        </CardFooter>
      </Card>
    </form>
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
import { useInstance } from "@/services/instance";

const router = useRouter();
const appConfigStore = useAppConfigStore();
const instanceService = useInstance();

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
  await appConfigStore.addInstance(values);
  await router.push("/home/friends");
});

async function fetchInstanceData() {
  if (!(await form.validateField("fullUrl")).valid) return;
  try {
    const instanceData = await instanceService.getInstanceData(
      form.values.fullUrl!,
    );
    form.setValues(instanceData);
    return;
  } catch (e) {
    form.setFieldError("fullUrl", "No instance running on this URL.");
    return;
  }
}
</script>
