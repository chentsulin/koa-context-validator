module.exports = {
  '*.(js|ts)': ['refined-typescript fix', 'eslint', 'oxfmt'],
  '*.(md|json|yml)': ['oxfmt --no-error-on-unmatched-pattern'],
};
