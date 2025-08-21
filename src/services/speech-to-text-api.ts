interface SpeechToTextResponse {
  text: string;
}

export async function speechToText(audioFile: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", audioFile);

  console.log("Sending audio file to API:", {
    name: audioFile.name,
    type: audioFile.type,
    size: audioFile.size,
  });

  const response = await fetch(`${import.meta.env.VITE_AI_API_URL}/speech/speech-to-text`, {
    method: "POST",
    headers: {
      "x-api-key": import.meta.env.VITE_AI_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Speech to text error:", response.status, response.statusText, errorText);
    throw new Error(
      `Speech to text failed: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  const data = (await response.json()) as SpeechToTextResponse;
  return data.text;
}
