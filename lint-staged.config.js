module.exports = {
  '*package.json': ['prettier-package-json --write'],
  '*.(js|ts)': ['refined-typescript fix', 'eslint', 'prettier --write'],
  '*.(md|json|yml)': ['prettier --write'],
};
