export const BASE_URL = 'http://localhost:3001';

export interface RequestInfo {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string | null;
}

export interface ResponseInfo {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  time_ms: number;
}

export interface ApiCallResult {
  request: RequestInfo;
  response: ResponseInfo;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

export interface ApiCallOptions {
  method: string;
  path: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body?: any;
}

export async function apiCall({ method, path, body }: ApiCallOptions): Promise<ApiCallResult> {
  const url = `${BASE_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  const hasBody = body !== undefined && body !== null && (method === 'POST' || method === 'PUT');
  const bodyString = hasBody ? JSON.stringify(body, null, 2) : null;

  const requestInfo: RequestInfo = {
    method,
    url,
    headers,
    body: bodyString,
  };

  const fetchOptions: RequestInit = {
    method,
    headers,
    body: bodyString ?? undefined,
  };

  const start = performance.now();
  const response = await fetch(url, fetchOptions);
  const elapsed = Math.round(performance.now() - start);

  // Collect response headers
  const responseHeaders: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    responseHeaders[key] = value;
  });

  // Read body text (204 No Content has no body)
  const rawBody = await response.text();
  let parsedData: unknown = null;

  if (rawBody) {
    try {
      parsedData = JSON.parse(rawBody);
    } catch {
      parsedData = rawBody;
    }
  }

  const responseInfo: ResponseInfo = {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
    body: rawBody || '(no body)',
    time_ms: elapsed,
  };

  return { request: requestInfo, response: responseInfo, data: parsedData };
}
