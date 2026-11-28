# PixelPress — Image Compressor

A responsive React image compressor. Images are processed locally in the browser using the Canvas API; image files are not uploaded to an application server.

## Features

- JPG, PNG, WebP, GIF and AVIF file selection (actual decoding depends on browser support).
- Output as WebP, JPG or PNG.
- Quality setting and optional maximum width.
- Before/after preview, file-size comparison and download.
- Responsive layout for desktop and mobile.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

Create a production build:

```bash
npm run build
npm run preview
```

## Publish on GitHub Pages

1. Create a GitHub repository named **image-compressor**.
2. Upload/push all project files to the repository's `main` branch.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. The workflow in `.github/workflows/deploy.yml` will build and publish the site when code is pushed to `main`.
6. Open **Actions** and wait for the deployment workflow to finish successfully.
7. Your site will be available at `https://YOUR-GITHUB-USERNAME.github.io/image-compressor/`.

Important: the Vite base path in `vite.config.js` assumes the repository name is exactly `image-compressor`. If you choose another repository name, update `/image-compressor/` to `/<your-repository-name>/`.

## Notes

- Compression happens on the user's device. Very large images may use significant browser memory.
- GIF files are decoded to a still image by the Canvas workflow; this tool does not preserve animation.
- PNG output is lossless; the quality slider primarily affects JPEG/WebP output.
- The project uses browser-native image decoding and Canvas encoding, so supported input/output formats can vary by browser.
