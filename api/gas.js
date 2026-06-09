export default async function handler(req, res) {
  const GAS_URL = 'https://script.google.com/macros/s/AKfycbyegzEK073C-GO5OFTQJpPXIP5oPz5t7xKOMPReBsJrBTb4TvyoPLmy9zMHmClI4fvrbw/exec';

  try {
    // Forward the query string if present
    const url = new URL(GAS_URL);
    if (req.url.includes('?')) {
      url.search = req.url.split('?')[1];
    }

    const options = {
      method: req.method,
      headers: {
        'Accept': 'application/json',
      },
    };

    // If it's a POST, forward the body
    if (req.method === 'POST' && req.body) {
      options.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      options.headers['Content-Type'] = 'application/json';
    }

    // Node's native fetch automatically follows 302 redirects (which GAS uses)
    const response = await fetch(url.toString(), options);
    const text = await response.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      // If it's not JSON, return as text
      return res.status(response.status).send(text);
    }

    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Vercel API Proxy Error:', error);
    return res.status(500).json({ status: 'error', message: error.message });
  }
}
