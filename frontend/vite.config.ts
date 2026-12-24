import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
  // Takes the "@/" alias of src/ from tsconfig.json.
  resolve: { tsconfigPaths: true },
});
