# Bundle Optimization Tasks

**Current Status**: Initial bundle is 5.19MB raw (1.06MB compressed), exceeding 2MB warning threshold by 3.19MB.

## High Priority Tasks

### 1. Lazy Load ApexCharts Library

**Impact**: ~1.4MB reduction
**Description**: Remove `node_modules/apexcharts/dist/apexcharts.min.js` from the global `scripts` array in `angular.json`. Instead, dynamically import ApexCharts in components that use charts using `import('apexcharts')` or install `ng-apexcharts` package for proper Angular integration.

### 2. Lazy Load jQuery and Bootstrap JS

**Impact**: ~150KB reduction
**Description**: Remove jQuery, Popper.js, and Bootstrap JS from global `scripts` array in `angular.json`. Replace jQuery usage with native DOM API or Angular methods. Use Bootstrap CSS-only version and implement Bootstrap components with Angular CDK or ng-bootstrap.

### 3. Remove Unused Angular Material Themes

**Impact**: ~100KB reduction
**Description**: In `angular.json` styles array, keep only one Angular Material theme instead of both `deeppurple-amber.css` and `indigo-pink.css`. Choose one and remove the other.

### 4. Add Missing CSS Files or Remove References

**Impact**: Eliminates build warnings
**Description**: Either add the missing CSS files to `src/assets/` directory or remove these references from `angular.json` styles array:

- `/assets/fontawesome-free/css/all.css`
- `/assets/fontawesome-free/css/fontawesome.css`
- `/assets/fontawesome-free/css/brands.css`
- `/assets/fontawesome-free/css/solid.css`
- `/assets/css/sb-admin-2.min.css`
- `/assets/css/custom-styles.css`

### 5. Implement Tree Shaking for Large Dependencies

**Impact**: Variable reduction
**Description**: Replace full library imports with specific function imports in TypeScript files. Examples:

- `import * as CryptoJS from 'crypto-js'` → `import { AES } from 'crypto-js'`
- `import * as _ from 'lodash'` → `import { map, filter } from 'lodash'`

## Medium Priority Tasks

### 6. Move Core-js Polyfills to Lazy Loading

**Impact**: ~50KB reduction
**Description**: In `src/polyfills.ts`, conditionally load polyfills only when needed using dynamic imports with feature detection.

### 7. Split Large Chunks Further

**Impact**: Better caching, faster loading
**Description**: Add route-based code splitting for large modules. Ensure all feature modules use `loadChildren: () => import('./path/module').then(m => m.ModuleName)` syntax in routing.

### 8. Optimize Image Assets

**Impact**: Variable reduction
**Description**: Compress images in `src/assets/images/` directory. Convert large images to WebP format with fallbacks. Implement lazy loading for images using Angular CDK or native `loading="lazy"`.

### 9. Enable Production Optimizations in Build

**Impact**: ~20-30% size reduction
**Description**: In `angular.json` worklink configuration, ensure these settings are enabled:

- `"optimization": true`
- `"buildOptimizer": true`
- `"vendorChunk": false` (to merge vendor code into main)
- `"namedChunks": false`

## Low Priority Tasks

### 10. Replace html2canvas with Lighter Alternative

**Impact**: ~200KB reduction
**Description**: Evaluate if html2canvas is necessary. If used only for screenshots, consider using native Canvas API or a lighter library like dom-to-image-more.

### 11. Replace file-saver with Native API

**Impact**: ~50KB reduction
**Description**: Replace file-saver library usage with native `URL.createObjectURL()` and `document.createElement('a')` for file downloads.

### 12. Implement Service Worker Caching

**Impact**: Better perceived performance
**Description**: Add Angular PWA using `ng add @angular/pwa` to cache static assets and API responses. Configure cache strategies in `ngsw-config.json`.

### 13. Analyze Bundle with webpack-bundle-analyzer

**Impact**: Identifies optimization opportunities
**Description**: Install webpack-bundle-analyzer and generate stats file with `ng build --configuration worklink --stats-json`. Run analyzer to identify largest dependencies and unused code.

### 14. Implement Preloading Strategies

**Impact**: Better UX
**Description**: Configure router preloading in `app-routing.module.ts` using `PreloadAllModules` or custom preloading strategy to load likely-needed modules in background.

## Measurement

After each task, measure bundle size improvement by running:

```bash
npm run build-worklink
```

Target: Reduce initial bundle from 5.19MB to under 3MB (warning threshold 2MB).
