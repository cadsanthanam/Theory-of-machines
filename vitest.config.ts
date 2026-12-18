import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { gzAssets } from './vite.gz-assets';
export default defineConfig({plugins:[gzAssets(),react()],test:{include:['tests/bootstrap/**/*.test.{ts,tsx,mjs}','tests/scaffold/**/*.test.{ts,tsx,mjs}','topics/**/tests/**/*.test.{ts,tsx,mjs}'],environment:'node',passWithNoTests:false,reporters:['default','json'],outputFile:{json:'w1-evidence/unit-results.json'}}});
