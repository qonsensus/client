<template>
  <div class="w-full h-full flex flex-col items-center justify-center">
    <form @submit="onSubmit" class="w-4/5 xl:w-2/5 2xl:w-2/8">
      <Card class="w-full">
        <CardHeader>
          <CardTitle>Add instance</CardTitle>
          <CardDescription>Connect to a new Qonsensus instance</CardDescription>
        </CardHeader>
        <CardContent>
          <VeeField v-slot="{ componentField, errors }" name="instanceUrl">
            <Field :data-invalid="!!errors.length">
              <FieldLabel>Instance URL</FieldLabel>
              <Input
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
import { string, z } from "zod";
import { toTypedSchema } from "@vee-validate/zod";
import { Button } from "@/components/ui/button";
import { Plus } from "@lucide/vue";
import { ApplicationConfig } from "@/models/application-config.model";
import { useAppConfigEditor } from "@/services/app-config-editor";
import { useRouter } from "vue-router";

const router = useRouter();

const schema = z.object({
  instanceUrl: string().url(),
});

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(schema),
  initialValues: {
    instanceUrl: "",
  },
});

const onSubmit = handleSubmit(async (values) => {
  const appConfig = (await (
    window as any
  ).appConfig.get()) as ApplicationConfig;
  const configEditor = useAppConfigEditor(appConfig);
  configEditor.addInstance(values.instanceUrl);
  await (window as any).appConfig.set(appConfig);
  router.push("/home/friends");
});
</script>
