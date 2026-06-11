module.exports = {
  root: true,
  extends: ["eslint:recommended"],
  rules: {
    "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
  },
  ignorePatterns: [
    "node_modules/",
    "dist/",
    "build/",
    "data/",
    "*.db",
    "*.db-*",
    "*.log",
  ],
  overrides: [
    {
      files: ["*.js", "*.cjs", "backend/**/*.js"],
      env: {
        node: true,
        es2022: true,
      },
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "script",
      },
    },
    {
      files: ["frontend/**/*.{js,jsx}"],
      env: {
        browser: true,
        es2022: true,
      },
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
      extends: [
        "eslint:recommended",
        "plugin:react/recommended",
        "plugin:react-hooks/recommended",
      ],
      settings: {
        react: {
          version: "detect",
        },
      },
      plugins: ["react", "react-hooks"],
      rules: {
        "react/prop-types": "off",
        "react/react-in-jsx-scope": "off",
      },
    },
  ],
};
