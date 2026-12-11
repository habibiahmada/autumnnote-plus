import { defineConfig } from 'vitest/config';

// Node 25 ships an experimental global `localStorage` that shadows jsdom's and
// has no methods unless --localstorage-file is given. Turn it off in the test
// workers so the jsdom Storage is what the editor sees. Guarded so a future
// Node that drops the flag doesn't refuse to start the workers.
const execArgv = process.allowedNodeEnvironmentFlags?.has?.('--experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : [];

export default defineConfig({
  test: {
    environment: './test/support/jsdom-environment.js',
    globals: true,
    include: ['test/**/*.test.js'],
    exclude: ['test/browser/**'],
    pool: 'forks',
    execArgv,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'clover', 'json', 'lcov'],
      include: ['src/js/**'],
      exclude: ['src/js/i18n/**'],
      // Thresholds sit ~1-2 points under the measured figures. Kept close on
      // purpose: a floor with six points of slack cannot fail, so it stops
      // being a regression guard and becomes decoration. Re-tighten these
      // whenever coverage climbs meaningfully above them. Figures as measured by
      // @vitest/coverage-v8 5 (it counts a little higher than 4 did).
      thresholds: {
        lines: 93,        // actual 94.6
        statements: 89,   // actual 90.8
        functions: 86,    // actual 88.1
        branches: 78,     // actual 79.9
        // Files with heavy pointer/canvas interaction that jsdom cannot drive
        // fully. Vitest excludes glob-matched files from the global figures,
        // so these are their own complete budget — not an exemption.
        'src/js/module/ImageCropOverlay.js': {
          lines: 95,      // actual 97.0
          functions: 91,  // actual 93.2
          branches: 67,   // actual 68.7
        },
        'src/js/module/IconDialog.js': {
          lines: 98,      // actual 99.1
          functions: 86,  // actual 87.5
          branches: 73,   // actual 74.8
        },
        'src/js/module/TableTooltip.js': {
          lines: 92,      // actual 93.4
          functions: 79,  // actual 80.4
          branches: 65,   // actual 66.0
        },
      },
    },
  },
});
