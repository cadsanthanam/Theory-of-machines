import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],test:{include:['tests/bootstrap/**/*.test.{ts,tsx,mjs}','tests/scaffold/**/*.test.{ts,tsx,mjs}','topics/**/tests/**/*.test.{ts,tsx,mjs}'],exclude:[...configDefaults.exclude,'topics/M0[2-8]-*/tests/**'],environment:'node',passWithNoTests:false,reporters:['default','json'],outputFile:{json:'w1-evidence/unit-results.json'}}});
