import ts from "typescript-eslint";
export default ts.config(
  { ignores: ["dist/**", ".ssr/**"] },
  ...ts.configs.recommended,
);
