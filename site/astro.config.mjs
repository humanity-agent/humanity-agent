import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://humanity-agent.org",
  build: { format: "directory" },
  devToolbar: { enabled: false },
});
