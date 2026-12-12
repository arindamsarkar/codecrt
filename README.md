# CodeCRT

Turn a photo, video or line of text into a vertical ASCII reel, with a scrolling code editor look. Media is rendered in the browser; there is no account or upload.

![CodeCRT rendering a synthetic moon image into a vertical ASCII reel](docs/codecrt.png)

## Make a reel

1. Open the folder on a static host, or run `python -m http.server 8000` in the repository and visit [localhost:8000](http://localhost:8000/).
2. Pick **Photo**, **Video** or **Text**. A short H.264 MP4 or WebM is a good starting clip. If a video is corrupt or unsupported, CodeCRT now reports that instead of saying it loaded.
3. Set the character set, color and detail, then select **Record 1080×1920**. The browser writes MP4 when supported and otherwise tries WebM. Recordings are **silent**; add audio in your video editor.
4. Open the downloaded reel before sharing it. On weaker devices, reducing detail may help.

**Decode** rebuilds video from a compatible folder of ASCII text frames. **Encrypt** packs a file as text with an integrity check; it is not a substitute for password-protected encryption.

## Checks

Run `node --test tests/*.test.cjs` for media-loading and offline-cache regression checks. On a browser with video export support, import a short clip and a corrupt clip, make a six-second reel, and open the saved video in your editor. Test offline reload only after a successful first load over HTTPS or localhost.

## License

No license file is present. No new license has been selected.
