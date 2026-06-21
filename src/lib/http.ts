/**
 * Helper to create a JSON Response with the proper headers.
 * @param data - the payload to JSON-encode
 * @param status - HTTP status code (defaults to 200)
 */
export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export default jsonResponse;
