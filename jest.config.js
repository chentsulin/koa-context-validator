module.exports = {
  // Jest replaces the plain name `babel-jest` with the copy among its own dependencies, which runs
  // Babel 7. The path selects the one installed here, which runs the same Babel 8 as the presets.
  transform: { '\\.[jt]sx?$': require.resolve('babel-jest') },
};
