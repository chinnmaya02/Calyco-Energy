import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

const __dirname = dirname(fileURLToPath(import.meta.url));

const config = [
  {
    ignores: [".next/**", "node_modules/**", "out/**", "build/**"],
  },
  ...nextCoreWebVitals,
  ...nextTypeScript,
  {
    settings: {
      next: { rootDir: __dirname },
    },
  },
];

export default config;
