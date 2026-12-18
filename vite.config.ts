import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

function serverBuild() {
  const preset = process.env["NITRO_PRESET"] ?? (process.env["VERCEL"] ? "vercel" : "node-server");
  return preset === "vercel" ? { preset } : { preset, output: { dir: "dist" } };
}

export default defineConfig(({ command, mode }) => {
  // Local development: make every .env value (not only VITE_ ones) available to
  // server code through process.env. On Vercel the real environment already has them.
  if (command === "serve") {
    for (const [name, value] of Object.entries(loadEnv(mode, process.cwd(), ""))) {
      process.env[name] ??= value;
    }
  }

  return {
    server: { host: "::", port: 8080 },
    css: { transformer: "lightningcss" as const },
    resolve: {
      dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core"],
    },
    plugins: [
      tailwindcss(),
      tsconfigPaths({ projects: ["./tsconfig.json"] }),
      // src/server.ts wraps the server entry so a crashed render returns a styled error page.
      tanstackStart({ server: { entry: "server" } }),
      // Production build. On Vercel: Vercel's Build Output format (.vercel/output), where
      // the server function answers every route. Anywhere else: a Node server in dist/
      // (run it with `node dist/server/index.mjs`).
      ...(command === "build" ? [nitro(serverBuild())] : []),
      react(),
    ],
  };
});
