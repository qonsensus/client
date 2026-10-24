import { createApp } from "vue";
import App from "./App.vue";
import { ApplicationConfig } from "@/models/application-config.model";

const config = (await (window as any).appConfig.get()) as ApplicationConfig;

const app = createApp(App);
app.provide("appConfig", config);
app.mount("#app");
