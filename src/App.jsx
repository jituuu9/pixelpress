import { useEffect, useRef, useState } from "react";
import {
  Image as ImageIcon, Upload, Download, Trash2, ShieldCheck,
  Zap, FileImage, CheckCircle2, AlertCircle, RefreshCw
} from "lucide-react";

const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getExtension = (mime) => mime === "image/jpeg" ? "jpg" : mime.split("/")[1] || "png";

export default function App() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [compressedUrl, setCompressedUrl] = useState("");
  const [compressedBlob, setCompressedBlob] = useState(null);
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState("image/webp");
  const [maxWidth, setMaxWidth] = useState(1920);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
  }, [sourceUrl, compressedUrl]);

  const resetOutput = () => {
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setCompressedUrl("");
    setCompressedBlob(null);
    setDone(false);
  };

  const loadFile = (picked) => {
    setError("");
    if (!picked) return;
    if (!picked.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"].includes(picked.type)) {
      setError("This browser may not support this image format. Try JPG, PNG, or WebP.");
      return;
    }
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    resetOutput();
    setFile(picked);
    setSourceUrl(URL.createObjectURL(picked));
  };

  const compress = async () => {
    if (!file || !sourceUrl) return;
    setBusy(true);
    setError("");
    resetOutput();
    try {
      const image = new Image();
      image.src = sourceUrl;
      await image.decode();

      const scale = maxWidth > 0 && image.naturalWidth > maxWidth
        ? maxWidth / image.naturalWidth : 1;
      const width = Math.max(1, Math.round(image.naturalWidth * scale));
      const height = Math.max(1, Math.round(image.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Your browser could not prepare the image.");

      if (format === "image/jpeg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
      }
      context.drawImage(image, 0, 0, width, height);

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, format, quality / 100)
      );
      if (!blob) throw new Error("Compression failed. Try another image or format.");

      const url = URL.createObjectURL(blob);
      setCompressedBlob(blob);
      setCompressedUrl(url);
      setDone(true);
    } catch (err) {
      setError(err?.message || "Something went wrong while compressing the image.");
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!compressedUrl || !compressedBlob) return;
    const link = document.createElement("a");
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    link.href = compressedUrl;
    link.download = `${baseName}-compressed.${getExtension(compressedBlob.type)}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const savings = file && compressedBlob
    ? Math.max(0, (1 - compressedBlob.size / file.size) * 100) : 0;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="PixelPress home">
          <span className="brand-mark"><ImageIcon size={21} /></span>
          <span>Pixel<span className="brand-accent">Press</span></span>
        </a>
        <span className="privacy"><ShieldCheck size={15} /> 100% private · Runs in your browser</span>
      </header>

      <section className="hero">
        <div className="eyebrow"><Zap size={14} /> SIMPLE. FAST. PRIVATE.</div>
        <h1>Smaller images.<br /><span>Same big impact.</span></h1>
        <p>Compress your images in seconds. No uploads to a server, no account, no fuss.</p>
      </section>

      <section className="workspace">
        {!file ? (
          <button className="dropzone" onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); loadFile(e.dataTransfer.files?.[0]); }}>
            <span className="upload-icon"><Upload size={27} /></span>
            <strong>Drop your image here</strong>
            <span className="drop-sub">or click to browse from your device</span>
            <span className="file-types">JPG · PNG · WEBP · GIF · AVIF</span>
          </button>
        ) : (
          <div className="editor">
            <div className="editor-head">
              <div className="file-title"><FileImage size={19} /><div><strong>{file.name}</strong><small>{formatBytes(file.size)} · {file.type || "Image"}</small></div></div>
              <button className="icon-button" onClick={() => { setFile(null); setSourceUrl(""); resetOutput(); setError(""); }} aria-label="Remove image"><Trash2 size={18} /></button>
            </div>
            <div className="preview-grid">
              <div className="preview-card"><span className="preview-label">ORIGINAL</span><img src={sourceUrl} alt="Original image preview" /><small>{formatBytes(file.size)}</small></div>
              <div className="preview-card"><span className="preview-label">COMPRESSED</span>{compressedUrl ? <img src={compressedUrl} alt="Compressed image preview" /> : <div className="preview-empty"><ImageIcon size={30} /><span>Your result appears here</span></div>}<small>{compressedBlob ? formatBytes(compressedBlob.size) : "—"}</small></div>
            </div>
            <div className="settings">
              <div className="setting-row">
                <div><label htmlFor="quality">Image quality</label><small>Lower quality usually means a smaller file</small></div>
                <strong className="value">{quality}%</strong>
              </div>
              <input id="quality" className="range" type="range" min="10" max="100" step="5" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
              <div className="range-labels"><span>Smaller file</span><span>Higher quality</span></div>
              <div className="setting-grid">
                <div className="field"><label htmlFor="format">Output format</label><select id="format" value={format} onChange={(e) => setFormat(e.target.value)}><option value="image/webp">WebP (recommended)</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></div>
                <div className="field"><label htmlFor="width">Maximum width (px)</label><input id="width" type="number" min="0" max="12000" value={maxWidth} onChange={(e) => setMaxWidth(Math.max(0, Math.min(12000, Number(e.target.value))))} /><small>0 = keep original dimensions</small></div>
              </div>
              <button className="primary-button" onClick={compress} disabled={busy}>{busy ? <><RefreshCw className="spin" size={18} /> Compressing…</> : <><Zap size={18} /> Compress image</>}</button>
              {error && <div className="error"><AlertCircle size={17} /> {error}</div>}
              {done && <div className="result-row"><div className="success"><CheckCircle2 size={18} /><span><strong>{savings.toFixed(1)}% smaller</strong><small>Saved {formatBytes(Math.max(0, file.size - compressedBlob.size))}</small></span></div><button className="download-button" onClick={download}><Download size={17} /> Download</button></div>}
            </div>
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => loadFile(e.target.files?.[0])} />
        {!file && error && <div className="error standalone"><AlertCircle size={17} /> {error}</div>}
      </section>

      <section className="benefits">
        <div><ShieldCheck /><strong>Your files stay yours</strong><span>Images are processed locally on your device.</span></div>
        <div><Zap /><strong>Quick results</strong><span>No waiting for server uploads or queues.</span></div>
        <div><FileImage /><strong>Easy downloads</strong><span>Choose a format and save your optimized image.</span></div>
      </section>
      <footer>Made for the web <span>·</span> PixelPress Image Compressor</footer>
    </main>
  );
}
