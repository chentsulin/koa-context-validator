module.exports = {
  '*.(js|ts)': ['refined-typescript fix', 'oxlint', 'oxfmt'],
  '*.(md|json|yml)': ['oxfmt --no-error-on-unmatched-pattern'],
};
