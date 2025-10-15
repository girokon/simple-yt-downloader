# 🎵 YouTube Audio Downloader

A minimal and convenient script for downloading audio from YouTube. It automatically installs all required dependencies on the first run.

## ✨ Features

- 📥 High-quality audio downloads
- 📊 Progress bar that displays:
  - Download percentage
  - Download speed
  - Estimated time remaining
- 🎯 Multiple output formats:
  - Auto (best available format, usually WebM/Opus)
  - MP3 (requires FFmpeg)
- 🚀 Automatic yt-dlp installation on first launch
- 🎨 Cleans file names from invalid characters

## 📋 Requirements

- Node.js (version 12 or newer)
- FFmpeg (optional, required for MP3 conversion)

### Installing FFmpeg

**macOS:**

```bash
brew install ffmpeg
```

**Windows:**

```bash
winget install ffmpeg
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt install ffmpeg
```

## 🚀 Setup

1. Clone this repository or download the files.
2. Install dependencies:

```bash
npm install
```

## 💻 Usage

### Basic usage (best available format)

```bash
node index.js "https://www.youtube.com/watch?v=VIDEO_ID"
```

### Download and convert to MP3

```bash
node index.js "https://www.youtube.com/watch?v=VIDEO_ID" mp3
```

### Examples

```bash
# Download in the best available format (typically WebM/Opus)
node index.js "https://www.youtube.com/watch?v=dQw4w9WgXcQ"

# Download and convert to MP3
node index.js "https://www.youtube.com/watch?v=dQw4w9WgXcQ" mp3
```

## 📖 Parameters

| Parameter | Description                             | Required               |
| --------- | --------------------------------------- | ---------------------- |
| URL       | YouTube video link                      | Yes                    |
| format    | Audio format (`auto` or `mp3`)          | No (defaults to `auto`) |

## 🎯 Sample output

```
Initializing yt-dlp...
Fetching video information...
Video found: "Never Gonna Give You Up"
Download started...

[download]  15.2% of 3.27MiB at 6.34MiB/s ETA 00:00
[download]  30.5% of 3.27MiB at 8.63MiB/s ETA 00:00
[download]  61.0% of 3.27MiB at 8.96MiB/s ETA 00:00
[download] 100.0% of 3.27MiB at 10.04MiB/s ETA 00:00

✅ Audio downloaded successfully!
📁 Saved to: /path/to/yt-downloader
📄 File name: Never Gonna Give You Up.webm
```

## 🔧 Technical details

- Uses `yt-dlp` for downloading (automatically fetched on first run)
- Wraps the binary via the `yt-dlp-wrap` package for Node.js
- Displays a real-time progress bar
- Automatically sanitizes file names

## 📝 Notes

- On the first launch the script downloads the `yt-dlp` binary (~3 MB)
- Downloaded files are saved next to the script in the `downloads` directory
- Without FFmpeg the MP3 format is unavailable and the best available format is used

## 🐛 Troubleshooting

### Error "yt-dlp not found"

The script automatically downloads yt-dlp on the first run. If you encounter an error, delete the `yt-dlp` file and run the script again.

### MP3 conversion does not work

Make sure FFmpeg is installed. You can check with:

```bash
ffmpeg -version
```

### Slow download speed

Download speed depends on your internet connection and YouTube's servers. The script always uses the fastest speed available.

## 📄 License

ISC

## 👨‍💻 Author

Built with ❤️ to make downloading YouTube audio easy.
