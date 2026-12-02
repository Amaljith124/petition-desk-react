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

// A hosted build (Cloudflare Pages) sets REACT_APP_SERVER_URL; it wins over the environment switch above.
module.exports = {
    serverUrl:
        process.env.REACT_APP_SERVER_URL ||
        (getEnvironment() === PROD
            ? 'https://api.example.com'
            : getEnvironment() === DEV
              ? 'https://dev-api.example.com'
              : 'http://localhost:4000')
};
