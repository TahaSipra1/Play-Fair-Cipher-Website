# Playfair Cipher — Educational Website

A responsive, static educational website for a university Information Security project. It explains the history, key-square construction, encryption and decryption, attacks, countermeasures, applications, and comparison with other ciphers.

## Project structure

```text
playfair-cipher-educational-website/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Run locally in VS Code

1. Extract the ZIP file.
2. Open the extracted `playfair-cipher-educational-website` folder in Visual Studio Code.
3. Open `index.html` in a browser.

Recommended: install the **Live Server** extension in VS Code, right-click `index.html`, and choose **Open with Live Server**. The browser will open a local address such as `http://127.0.0.1:5500`.

No backend, database, build step, or package installation is required. The theme preference is stored in browser local storage. Google Fonts are loaded from the internet; system fallback fonts are included.

## Deploy to GitHub Pages

1. Sign in to GitHub and create a new public repository, for example `playfair-cipher-website`.
2. Upload `index.html`, `style.css`, `script.js`, and `README.md` to the repository root. Do not upload only the containing folder as a nested directory.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then click **Save**.
6. Wait for GitHub Pages to publish. Your public URL will look like:
   `https://YOUR-USERNAME.github.io/playfair-cipher-website/`
7. Open that URL on a phone and a computer to check responsiveness.

## Deploy to Vercel

1. Sign in at https://vercel.com and choose **Add New → Project**.
2. Import the GitHub repository.
3. For this plain HTML/CSS/JS project, leave the framework preset as **Other**.
4. Leave the build command and output directory empty/default (the static files are in the repository root).
5. Click **Deploy**.
6. Vercel will provide a public URL similar to `https://your-project-name.vercel.app`.

## Accuracy notes for viva

- The standard MONARCHY square is:

  ```text
  M O N A R
  C H Y B D
  E F G I/J K
  L P Q S T
  U V W X Z
  ```

- `INSTRUMENTS` is prepared as `IN ST RU ME NT SX`.
- Encryption gives `GA TL MZ CL RQ XA`, or `GATLMZCLRQXA`.
- Decryption returns `INSTRUMENTSX`; remove the final padding X by context to recover `INSTRUMENTS`.
- The I/J merge and filler removal can make exact recovery of the original spelling ambiguous.
- Playfair is a historical teaching cipher, not suitable for protecting modern sensitive data. Use modern authenticated encryption, such as AES-GCM via a trusted implementation, for real applications.

## Customization

- Edit page content in `index.html`.
- Change colors, layout, and responsive behavior in `style.css`.
- Change theme, mobile navigation, copy feedback, and section tracking in `script.js`.
