"use client";

import { useMemo, useState } from "react";

type ContentAsset = {
  src: string;
  filename: string;
  label: string;
};

const CONTENT: ContentAsset[] = [
  {
    src: "/content/Facetune_19-05-2026-16-30-37.JPG",
    filename: "Facetune_19-05-2026-16-30-37.JPG",
    label: "Exclusive image 01",
  },
  {
    src: "/content/050826-KESHA_AO_ORAGAMI_FUJI-0261.JPG",
    filename: "050826-KESHA_AO_ORAGAMI_FUJI-0261.JPG",
    label: "Exclusive image 02",
  },
  {
    src: "/content/050826-KESHA_AO_ORAGAMI_DIGI-0800.JPG",
    filename: "050826-KESHA_AO_ORAGAMI_DIGI-0800.JPG",
    label: "Exclusive image 03",
  },
];

const WATERMARK = "Concord, CA -- 05/29/26";

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  const [assetIndex, setAssetIndex] = useState(0);

  const selectedAsset = CONTENT[assetIndex];

  const nextIndex = useMemo(() => {
    if (CONTENT.length < 2) return 0;
    return (assetIndex + 1 + Math.floor(Math.random() * (CONTENT.length - 1))) % CONTENT.length;
  }, [assetIndex]);

  function handleReveal() {
    if (isOpen) {
      setIsOpen(false);
      window.setTimeout(() => setAssetIndex(nextIndex), 780);
      return;
    }

    setAssetIndex(Math.floor(Math.random() * CONTENT.length));
    window.setTimeout(() => setIsOpen(true), 80);
  }

  async function handleDownload() {
    const image = new Image();
    image.src = selectedAsset.src;
    await image.decode();

    const size = 1600;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = Math.max(size / image.naturalWidth, size / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    const left = (size - width) / 2;
    const top = (size - height) / 2;

    ctx.drawImage(image, left, top, width, height);

    const barX = 86;
    const barY = size - 154;
    const barW = size - barX * 2;
    const barH = 74;
    ctx.fillStyle = "rgba(45, 32, 22, 0.7)";
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, barH / 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 248, 235, 0.96)";
    ctx.font = "700 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(WATERMARK.toUpperCase(), size / 2, barY + barH / 2 + 1);

    const filename = `kesha-concord-05-29-26-${selectedAsset.filename.replace(/\.[^.]+$/, "")}.jpg`;

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92)
    );
    if (!blob) return;

    if (navigator.share && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      const file = new File([blob], filename, { type: "image/jpeg" });
      try {
        await navigator.share({ files: [file] });
      } catch {
        // user cancelled share sheet
      }
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="stage-shell">
      <section className={`stage ${isOpen ? "is-open" : ""}`} aria-label="Origami exclusive content reveal">
        <button className="reveal-plane" type="button" onClick={handleReveal} aria-expanded={isOpen}>
          <span className="sr-only">{isOpen ? "Fold exclusive content" : "Unfold exclusive content"}</span>
          <span className="content-layer" aria-hidden="true">
            <img className="content-image" src={selectedAsset.src} alt="" draggable="false" />
            <span className="watermark">{WATERMARK}</span>
            <span className="paper-grain" />
          </span>

          <img className="crane-layer" src="/assets/kesha-crane.PNG" alt="" draggable="false" />

        </button>

        <div className="controls" aria-live="polite">
          <p className="eyebrow">{isOpen ? selectedAsset.label : "Exclusive content"}</p>
          <h1>{isOpen ? "Unlocked" : "Tap to unfold"}</h1>
          <p className="supporting">
            {isOpen ? WATERMARK : ""}
          </p>
          {isOpen ? (
            <button className="download-link" type="button" onClick={handleDownload}>
              Download image
            </button>
          ) : null}
        </div>
      </section>
    </main>
  );
}
