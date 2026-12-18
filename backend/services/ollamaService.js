const http = require('http');

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3.5:2b';
const OLLAMA_TIMEOUT = parseInt(process.env.OLLAMA_TIMEOUT || '60000', 10);

let modelReadyCache = null;
let modelReadyCacheTime = 0;
const MODEL_READY_CACHE_TTL = 30000;

function parseOllamaUrl() {
  try {
    const url = new URL(OLLAMA_URL);
    return {
      hostname: url.hostname || 'localhost',
      port: url.port || (url.protocol === 'https:' ? '443' : '11434'),
      protocol: url.protocol,
    };
  } catch (err) {
    return { hostname: 'localhost', port: '11434', protocol: 'http:' };
  }
}

const OLLAMA_HOST = parseOllamaUrl();

function makeRequestOptions(path, method, extraHeaders, timeout) {
  return {
    hostname: OLLAMA_HOST.hostname,
    port: OLLAMA_HOST.port,
    path: path,
    method: method,
    headers: {
      'Content-Type': 'application/json',
      ...(extraHeaders || {}),
    },
    timeout: timeout !== undefined ? timeout : OLLAMA_TIMEOUT,
  };
}

function readStream(res) {
  return new Promise((resolve, reject) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      resolve(data);
    });
    res.on('error', (err) => {
      reject(err);
    });
  });
}

function classifyError(err, context) {
  if (err.code === 'ECONNREFUSED') {
    return new Error(`Ollama connection refused - ensure Ollama is running at ${OLLAMA_URL}`);
  }
  if (err.code === 'ECONNRESET') {
    return new Error(`Ollama connection was reset`);
  }
  if (err.code === 'ETIMEDOUT' || err.message && err.message.includes('timed out')) {
    return new Error(`Ollama request timed out after ${OLLAMA_TIMEOUT / 1000} seconds`);
  }
  if (err.message && err.message.includes('model not found')) {
    return new Error(`Ollama model "${OLLAMA_MODEL}" not found. Run: ollama pull ${OLLAMA_MODEL}`);
  }
  return new Error(`Ollama error (${context}): ${err.message}`);
}

function ollamaChat(messages, options = {}) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const payload = JSON.stringify({
      model: OLLAMA_MODEL,
      messages,
      stream: false,
      temperature: options.temperature || 0.7,
      top_p: options.top_p || 0.9,
      num_predict: options.num_predict || 150,
    });

    console.log(`[OllamaService] Sending non-streaming request to ${OLLAMA_URL}/api/chat`);

    const req = http.request(
      `${OLLAMA_URL}/api/chat`,
      makeRequestOptions('/api/chat', 'POST', {
        'Content-Length': Buffer.byteLength(payload),
      }),
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          const duration = Date.now() - startTime;
          try {
            const parsed = JSON.parse(data);
            if (parsed.message && parsed.message.content) {
              console.log(`[OllamaService] Non-streaming response in ${duration}ms, content length: ${parsed.message.content.length}`);
              resolve(parsed.message.content);
            } else if (parsed.response) {
              console.log(`[OllamaService] Non-streaming response in ${duration}ms`);
              resolve(parsed.response);
            } else {
              reject(new Error('Ollama returned empty response content'));
            }
          } catch (err) {
            console.error(`[OllamaService] Parse error after ${duration}ms:`, err.message);
            reject(new Error('Failed to parse Ollama response: ' + err.message));
          }
        });
      },
    );

    req.on('error', (err) => {
      const duration = Date.now() - startTime;
      console.error(`[OllamaService] Connection error after ${duration}ms:`, err.message);
      reject(classifyError(err, 'connection'));
    });

    req.on('timeout', () => {
      const duration = Date.now() - startTime;
      console.error(`[OllamaService] Request timed out after ${duration}ms`);
      req.destroy(new Error(`Ollama request timed out after ${OLLAMA_TIMEOUT / 1000} seconds`));
    });

    req.write(payload);
    req.end();
  });
}

function ollamaChatStream(messages, options = {}) {
  const streamTimeout = options.timeoutMs || OLLAMA_TIMEOUT;
  const onChunk = options.onChunk || null;
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    let chunks = [];
    let chunkCount = 0;

    const payload = JSON.stringify({
      model: OLLAMA_MODEL,
      messages,
      stream: true,
      temperature: options.temperature || 0.7,
      top_p: options.top_p || 0.9,
      num_predict: options.num_predict || 150,
    });

    console.log(`[OllamaService] Sending streaming request to ${OLLAMA_URL}/api/chat`);

    const req = http.request(
      `${OLLAMA_URL}/api/chat`,
      makeRequestOptions('/api/chat', 'POST', {
        'Content-Length': Buffer.byteLength(payload),
      }, streamTimeout),
      (res) => {
        if (res.statusCode !== 200) {
          let errorData = '';
          res.on('data', (chunk) => { errorData += chunk; });
          res.on('end', () => {
            try {
              const parsed = JSON.parse(errorData);
              reject(new Error(`Ollama error (${res.statusCode}): ${parsed.error || errorData}`));
            } catch (e) {
              reject(new Error(`Ollama returned status ${res.statusCode}`));
            }
          });
          return;
        }

        res.on('data', (chunk) => {
          const text = chunk.toString();
          const lines = text.split('\n').filter(line => line.trim());
          for (const line of lines) {
            try {
              const parsed = JSON.parse(line);
              if (parsed.message && parsed.message.content) {
                const token = parsed.message.content;
                chunks.push(token);
                chunkCount++;
                // Call onChunk callback for progressive streaming to frontend
                if (onChunk) {
                  try { onChunk(token); } catch (e) { /* ignore callback errors */ }
                }
              }
              if (parsed.done) {
                const fullText = chunks.join('');
                const duration = Date.now() - startTime;
                console.log(`[OllamaService] Streaming complete in ${duration}ms, ${chunkCount} chunks, ${fullText.length} chars`);
                resolve(fullText);
                return;
              }
            } catch (err) {
              // Skip malformed lines
            }
          }
        });

        res.on('end', () => {
          if (chunks.length > 0) {
            const fullText = chunks.join('');
            const duration = Date.now() - startTime;
            console.log(`[OllamaService] Stream ended in ${duration}ms, ${chunkCount} chunks, ${fullText.length} chars`);
            resolve(fullText);
          } else {
            reject(new Error('Ollama returned empty response'));
          }
        });

        res.on('error', (err) => {
          const duration = Date.now() - startTime;
          console.error(`[OllamaService] Stream error after ${duration}ms:`, err.message);
          reject(classifyError(err, 'stream'));
        });
      },
    );

    req.on('error', (err) => {
      const duration = Date.now() - startTime;
      console.error(`[OllamaService] Connection error after ${duration}ms:`, err.message);
      reject(classifyError(err, 'connection'));
    });

    req.on('timeout', () => {
      const duration = Date.now() - startTime;
      console.error(`[OllamaService] Stream timed out after ${duration}ms`);
      req.destroy(new Error(`Ollama request timed out after ${streamTimeout / 1000} seconds`));
    });

    req.write(payload);
    req.end();
  });
}

async function checkOllamaHealth() {
  const now = Date.now();
  if (modelReadyCache && now - modelReadyCacheTime < MODEL_READY_CACHE_TTL) {
    return modelReadyCache;
  }

  return new Promise((resolve) => {
    const startTime = Date.now();
    const payload = JSON.stringify({ model: OLLAMA_MODEL });
    const req = http.request(
      `${OLLAMA_URL}/api/show`,
      makeRequestOptions('/api/show', 'POST', {
        'Content-Length': Buffer.byteLength(payload),
      }, 10000),
      (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          const duration = Date.now() - startTime;
          try {
            JSON.parse(data);
            modelReadyCache = true;
            modelReadyCacheTime = now;
            console.log(`[OllamaService] Health check passed in ${duration}ms`);
            resolve(true);
          } catch (err) {
            modelReadyCache = false;
            modelReadyCacheTime = now;
            console.log(`[OllamaService] Health check failed in ${duration}ms`);
            resolve(false);
          }
        });
      },
    );

    req.on('error', () => {
      const duration = Date.now() - startTime;
      modelReadyCache = false;
      modelReadyCacheTime = now;
      console.log(`[OllamaService] Health check connection error after ${duration}ms`);
      resolve(false);
    });

    req.on('timeout', () => {
      modelReadyCache = false;
      modelReadyCacheTime = now;
      req.destroy();
      resolve(false);
    });

    req.write(payload);
    req.end();
  });
}

module.exports = {
  ollamaChat,
  ollamaChatStream,
  checkOllamaHealth,
  OLLAMA_MODEL,
  OLLAMA_URL,
  OLLAMA_TIMEOUT,
  classifyError,
};