import { defineConfig } from 'vite';
import obfuscator from 'vite-plugin-javascript-obfuscator';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',
  plugins: [
    obfuscator({
      apply: 'build',
      options: {
        compact: true,
        controlFlowFlattening: false, // MEDIDO: con flattening el GA pasa de ~22s a >300s;
                                      // los bucles calientes (simulate/evaluate) no deben aplanarse
        deadCodeInjection: false,
        stringArray: true,
        stringArrayThreshold: 0.75,
        numbersToExpressions: false,
        renameGlobals: false,
        selfDefending: false,
        debugProtection: false,
        disableConsoleOutput: true,
        identifierNamesGenerator: 'hexadecimal'
      }
    }),
    viteSingleFile()
  ],
  build: {
    target: 'es2019',
    minify: false,        // el obfuscador ya compacta; doble minificación puede romper el stringArray
    sourcemap: false
  }
});
