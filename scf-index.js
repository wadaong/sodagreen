// 腾讯云 SCF HTTP 云函数入口
const { appRouter } = require('./api/router');
const { createContext } = require('./api/context');
const { fetchRequestHandler } = require('@trpc/server/adapters/fetch');

const handleRequest = async (event) => {
  const url = `http://${event.headers.host || 'localhost'}${event.path}${event.queryString ? '?' + event.queryString : ''}`;
  
  const headers = new Headers();
  Object.entries(event.headers || {}).forEach(([key, value]) => {
    if (value) headers.set(key, String(value));
  });

  const body = event.body 
    ? Buffer.from(event.body, event.isBase64Encoded ? 'base64' : 'utf8')
    : undefined;

  const request = new Request(url, {
    method: event.httpMethod || 'GET',
    headers,
    body,
  });

  // Handle OAuth callback
  if (event.path === '/api/oauth/callback') {
    const { createOAuthCallbackHandler } = require('./api/kimi/auth');
    const handler = createOAuthCallbackHandler();
    return handler(request);
  }

  // Handle tRPC
  if (event.path.startsWith('/api/trpc/')) {
    return fetchRequestHandler({
      endpoint: '/api/trpc',
      req: request,
      router: appRouter,
      createContext: (opts) => createContext({
        req: opts.req,
        resHeaders: new Headers(),
      }),
    });
  }

  return new Response(JSON.stringify({ error: 'Not Found' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' },
  });
};

exports.main_handler = async (event, context) => {
  try {
    const response = await handleRequest(event);
    const body = await response.text();
    
    return {
      isBase64Encoded: false,
      statusCode: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      body,
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
};
