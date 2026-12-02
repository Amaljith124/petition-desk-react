const PROD = 'production';
const DEV = 'development';
const LOCAL = 'local';
const selectedEnv = 3; // 1 production, 2 development, 3 local

function getEnvironment() {
    if (selectedEnv === 1) {
        return PROD;
    } else if (selectedEnv === 2) {
        return DEV;
    } else {
        return LOCAL;
    }
}

module.exports = {
    serverUrl:
        getEnvironment() === PROD
            ? 'https://api.example.com'
            : getEnvironment() === DEV
              ? 'https://dev-api.example.com'
              : 'http://localhost:4000'
};
