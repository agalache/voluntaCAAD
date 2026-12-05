/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: ['node_modules/**', 'dist/**'],
  rules: {
    'declaration-no-important': true,
    'no-duplicate-selectors': true,
    'declaration-block-no-duplicate-properties': true,
    'block-no-empty': true,
    'color-no-invalid-hex': true,
    'property-no-unknown': true,
    'selector-type-no-unknown': true,
    'selector-max-specificity': '0,3,0',
    'media-feature-range-notation': 'prefix',
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['global', 'local'],
      },
    ],
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9-]+$',
      {
        message: 'Expected class selector to be kebab-case or camelCase (CSS Modules)',
      },
    ],
  },
}
