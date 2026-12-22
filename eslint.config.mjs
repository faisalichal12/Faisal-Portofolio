import nextConfig from "eslint-config-next";
import { globalIgnores } from "eslint/config";

// eslint-config-next exports a flat-config array; spread it.
export default [
  ...nextConfig,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  globalIgnores(["node_modules", ".next", "out", ".data", "scripts"]),
];
