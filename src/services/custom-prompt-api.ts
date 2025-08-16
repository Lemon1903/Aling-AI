export async function textToStructuredData<T>(
  prompt: string,
  content: string,
  expected_output: T,
): Promise<T> {
  const request = { prompt, content, expected_output };

  const response = await fetch(`${import.meta.env.VITE_AI_API_URL}/ai/prompt`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_AI_API_KEY,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`AI prompt failed: ${response.statusText}`);
  }

  return response.json();
}
