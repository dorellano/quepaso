// Minimal stateless MCP server (JSON-RPC over HTTP) exposing site info.
const INFO = {
  name: 'El Imperio',
  url: 'https://elimperio.com.ar/',
  description: 'Sitio de noticias con sistema de premios: XP, rachas, scratch cards, ruleta y ranking.',
  pages: { home: 'https://elimperio.com.ar/', about: 'https://elimperio.com.ar/about.html' }
};
const TOOLS = [{
  name: 'get_site_info',
  description: 'Devuelve información general de El Imperio y enlaces a sus páginas.',
  inputSchema: { type: 'object', properties: {} }
}];

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  const { id = null, method, params } = req.body || {};
  const ok = result => res.status(200).json({ jsonrpc: '2.0', id, result });
  switch (method) {
    case 'initialize':
      return ok({
        protocolVersion: '2025-06-18',
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'elimperio', version: '1.0.0' }
      });
    case 'tools/list':
      return ok({ tools: TOOLS });
    case 'tools/call':
      if (params?.name === 'get_site_info')
        return ok({ content: [{ type: 'text', text: JSON.stringify(INFO) }] });
      return res.status(200).json({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown tool' } });
    case 'ping':
      return ok({});
    default:
      if (method && method.startsWith('notifications/')) return res.status(202).end();
      return res.status(200).json({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } });
  }
}
