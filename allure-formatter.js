const { AllureRuntime, CucumberJSAllureFormatter } = require('allure-cucumberjs');

// Custom formatter entrypoint for Cucumber to produce Allure results.
module.exports = function AllureFormatter(options) {
  const allureRuntime = new AllureRuntime({ resultsDir: 'allure-results' });
  return new CucumberJSAllureFormatter(options, allureRuntime, {});
};
