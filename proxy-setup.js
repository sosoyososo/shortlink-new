// Force set Node.js global proxy
const { HttpsProxyAgent } = require('https-proxy-agent');
const https = require('https');

// Prevent duplicate proxy setup
if (!global.__proxy_configured) {
  // Check proxy environment variables
  const proxyUrl = process.env.https_proxy || process.env.HTTPS_PROXY;

  if (proxyUrl) {
    console.log(`[Proxy] Setting global proxy: ${proxyUrl}`);

    // Create proxy agent
    const proxyAgent = new HttpsProxyAgent(proxyUrl);

    // Override global HTTPS agent
    https.globalAgent = proxyAgent;

    console.log('[Proxy] Global proxy setup complete');
    global.__proxy_configured = true;
  } else {
    console.log('[Proxy] No proxy configuration detected');
  }
}
