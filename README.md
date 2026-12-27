<p align="center">
  <img src="docs/skjermbilder/ikon.png" width="96" alt="ViddePDF">
</p>

<h1 align="center">ViddePDF</h1>
<p align="center"><b>Free, private PDF tool with measurement in drawings.</b><br>For Windows, Mac and Linux.</p>

<!-- nedlasting -->
<p align="center">
  <a href="https://github.com/Doser86/ViddePDF/releases/download/v0.8.1/ViddePDF-0.8.1-win-x64.exe"><img src="https://img.shields.io/badge/Windows-Download%20.exe-6366f1?style=for-the-badge&logo=windows&logoColor=white" alt="Windows"></a>
  <a href="https://github.com/Doser86/ViddePDF/releases/download/v0.8.1/ViddePDF-0.8.1-mac-arm64.dmg"><img src="https://img.shields.io/badge/Mac%20M1–M4-Download%20.dmg-8b5cf6?style=for-the-badge&logo=apple&logoColor=white" alt="Mac (Apple silicon)"></a>
  <a href="https://github.com/Doser86/ViddePDF/releases/download/v0.8.1/ViddePDF-0.8.1-mac-x64.dmg"><img src="https://img.shields.io/badge/Mac%20Intel-Download%20.dmg-8b5cf6?style=for-the-badge&logo=apple&logoColor=white" alt="Mac (Intel)"></a>
  <a href="https://github.com/Doser86/ViddePDF/releases/download/v0.8.1/ViddePDF-0.8.1-linux-amd64.deb"><img src="https://img.shields.io/badge/Ubuntu%20·%20Debian%20·%20Mint-Download%20.deb-6366f1?style=for-the-badge&logo=ubuntu&logoColor=white" alt="Linux (.deb)"></a>
  <a href="https://github.com/Doser86/ViddePDF/releases/download/v0.8.1/ViddePDF-0.8.1-linux-x86_64.rpm"><img src="https://img.shields.io/badge/Fedora-Download%20.rpm-6366f1?style=for-the-badge&logo=fedora&logoColor=white" alt="Fedora (.rpm)"></a>
  <a href="https://github.com/Doser86/ViddePDF/releases/download/v0.8.1/ViddePDF-0.8.1-x86_64.flatpak"><img src="https://img.shields.io/badge/Bazzite-Download%20Flatpak-8b5cf6?style=for-the-badge&logo=flatpak&logoColor=white" alt="Bazzite / Fedora Atomic (Flatpak)"></a>
  <a href="https://github.com/Doser86/ViddePDF/releases/download/v0.8.1/ViddePDF-0.8.1-linux-x86_64.AppImage"><img src="https://img.shields.io/badge/Linux-Download%20AppImage-6366f1?style=for-the-badge&logo=linux&logoColor=white" alt="Linux (AppImage)"></a>
</p>
<!-- /nedlasting -->
<p align="center"><sub>Version 0.8.1 · <a href="https://github.com/Doser86/ViddePDF/releases/latest">What's new</a> · <a href="https://github.com/Doser86/ViddePDF/releases">All versions</a> · <a href="#installation">Installation</a></sub></p>

![ViddePDF – measuring in a drawing](docs/skjermbilder/maling.png)

## What ViddePDF does

**Measurement in drawings**
- Length, polyline (several segments with a total), rectangle and polygon (area and perimeter)
- Drawing scale (1:50, 1:100 …) or calibration against a known length
- Groups with their own colours, and export to Excel
- Measurements are saved in the PDF and are there the next time you open it
- Values follow the direction of each line and are never upside down

**PDF tools**
- Merge, split, rotate, compress and convert
- Edit text, comment, redact, sign and fill in forms
- Interface in many languages, including English and Norwegian
- Can be your default PDF app – double-click a PDF and it opens in ViddePDF

**Privacy**
- Everything runs locally on your computer. No account, no tracking, no uploads.
- The only network contact is the check for new versions here on GitHub.

## Updates

ViddePDF checks for new versions when it starts and shows what is new.
On Windows and Linux (.deb, .rpm, AppImage) the update installs with **Install now**; the Flatpak version updates through Discover. On Mac the download page opens and you install it as usual.

## Installation

| System | How |
|---|---|
| **Windows** | Run the `.exe` file. The first time, SmartScreen may say "Windows protected your PC": choose **More info** → **Run anyway**. |
| **Mac** | Open the `.dmg` file and drag ViddePDF to **Applications**. First start: right-click ViddePDF → **Open** → **Open**. Choose M1–M4 for newer Macs, Intel for older ones. |
| **Linux – Ubuntu, Debian, Zorin, Mint, Pop!_OS** | Double-click the `.deb` file and choose **Install** (or `sudo apt install ./ViddePDF-*.deb`). |
| **Linux – Fedora** | `sudo dnf install ./ViddePDF-*.rpm` |
| **Linux – Bazzite, Fedora Atomic (Silverblue, Kinoite)** | Recommended: the `.flatpak` file – double-click it (Discover) or `flatpak install --user ./ViddePDF-*.flatpak`. Settings, logins and projects are shared with the other packages. |
| **Linux – other** | The `.AppImage` file: `chmod +x ViddePDF-*.AppImage` and start it. If it says *libfuse.so.2* is missing, start it with `--appimage-extract-and-run`. |

## License

MIT – see [LICENSE](LICENSE).
