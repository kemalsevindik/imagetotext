import { ChangeEvent, DragEvent, useState } from "react";
import { processImage } from "./api";

const TARGET_LANGUAGES = [
  { code: "EN-US", label: "English" },
  { code: "TR", label: "Türkçe" },
  { code: "DE", label: "Deutsch" },
  { code: "FR", label: "Français" },
  { code: "ES", label: "Español" },
];

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [targetLang, setTargetLang] = useState("TR");
  const [extractedText, setExtractedText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  function applyFile(selected: File | null) {
    setFile(selected);
    setExtractedText("");
    setTranslatedText("");
    setError("");

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    applyFile(event.target.files?.[0] ?? null);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    if (dropped && dropped.type.startsWith("image/")) {
      applyFile(dropped);
    }
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  async function handleSubmit() {
    if (!file) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await processImage(file, targetLang);
      setExtractedText(result.extracted_text);
      setTranslatedText(result.translated_text);
    } catch (err) {
      setError("İşlem başarısız oldu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="app">
        <header className="header">
          <div className="logo">📄→🌐</div>
          <h1>Image to Text &amp; Translate</h1>
          <p className="subtitle">
            Bir görsel yükle, metni otomatik çıkaralım ve dilediğin dile çevirelim.
          </p>
        </header>

        <label
          className={`dropzone${isDragging ? " dragging" : ""}${file ? " has-file" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <input type="file" accept="image/*" onChange={handleFileChange} hidden />
          {previewUrl ? (
            <img className="preview" src={previewUrl} alt="preview" />
          ) : (
            <div className="dropzone-placeholder">
              <span className="dropzone-icon">⬆</span>
              <span>Görseli buraya sürükle ya da tıklayıp seç</span>
            </div>
          )}
        </label>

        <div className="controls">
          <select
            className="lang-select"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
          >
            {TARGET_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>

          <button className="submit-button" onClick={handleSubmit} disabled={!file || loading}>
            {loading ? (
              <span className="spinner" />
            ) : (
              "Metni Çıkar ve Çevir"
            )}
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        {(extractedText || translatedText) && (
          <div className="results">
            <div className="result-card">
              <h2>Çıkarılan Metin</h2>
              <p>{extractedText}</p>
            </div>

            <div className="result-card">
              <h2>Çeviri</h2>
              <p>{translatedText}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
