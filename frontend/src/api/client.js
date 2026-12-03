async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      message = data.message || data.error || message;
    } catch {
      // ignore non-json body
    }
    throw new Error(message);
  }

  return response.json();
}

export const api = {
  listTemplates() {
    return request('/api/templates');
  },

  listPortfolios() {
    return request('/api/portfolios');
  },

  generatePortfolio({ username, template, jobId }) {
    return request('/api/portfolios/generate', {
      method: 'POST',
      body: JSON.stringify({ username, template, jobId }),
    });
  },

  getPortfolio(id) {
    return request(`/api/portfolios/${encodeURIComponent(id)}`);
  },

  updatePortfolio(id, payload) {
    return request(`/api/portfolios/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  resyncPortfolio(id) {
    return request(`/api/portfolios/${encodeURIComponent(id)}/resync`, {
      method: 'POST',
    });
  },

  publishPortfolio(id) {
    return request(`/api/portfolios/${encodeURIComponent(id)}/publish`, {
      method: 'POST',
    });
  },

  unpublishPortfolio(id) {
    return request(`/api/portfolios/${encodeURIComponent(id)}/unpublish`, {
      method: 'POST',
    });
  },

  getPublicPortfolio(slug) {
    return request(`/u/${encodeURIComponent(slug)}`);
  },

  getJobStatus(jobId) {
    return request(`/api/jobs/${encodeURIComponent(jobId)}`);
  },
};

export function subscribeToJobProgress(jobId, onEvent) {
  let closed = false;
  let pollTimer = null;
  let es = null;

  const startPolling = () => {
    if (closed || pollTimer) return;
    pollTimer = setInterval(async () => {
      if (closed) return;
      try {
        const data = await api.getJobStatus(jobId);
        onEvent(data);
        if (data.status === 'completed' || data.status === 'failed') {
          cleanup();
        }
      } catch {
        // retry next tick
      }
    }, 600);
  };

  if (typeof EventSource !== 'undefined') {
    es = new EventSource(`/api/jobs/${encodeURIComponent(jobId)}/events`);
    es.addEventListener('progress', (event) => {
      try {
        const data = JSON.parse(event.data);
        onEvent(data);
        if (data.status === 'completed' || data.status === 'failed') {
          cleanup();
        }
      } catch {
        // ignore malformed event
      }
    });
    es.onerror = () => {
      if (es) {
        es.close();
        es = null;
      }
      startPolling();
    };
  } else {
    startPolling();
  }

  function cleanup() {
    closed = true;
    if (es) {
      es.close();
      es = null;
    }
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  return cleanup;
}
