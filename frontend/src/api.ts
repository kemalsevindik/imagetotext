export interface ProcessResult {
  extracted_text: string;
  translated_text: string;
}

const API_BASE_URL = "http://localhost:8000";

export async function processImage(
  file: File,
  targetLang: string
): Promise<ProcessResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("target_lang", targetLang);

  const response = await fetch(`${API_BASE_URL}/api/process`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}
