// Import required modules
const YTDlpWrap = require("yt-dlp-wrap").default; // Reliable wrapper around yt-dlp
const path = require("path"); // Utilities for working with file paths
const fs = require("fs");
const { execSync, spawn } = require("child_process");

/**
 * Checks whether FFmpeg is installed.
 */
function checkFFmpeg() {
  try {
    execSync("ffmpeg -version", { stdio: "ignore" });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Main helper that downloads audio from YouTube.
 * @param {string} url - YouTube video URL.
 * @param {string} [format] - Audio format (mp3, m4a, webm, or auto).
 * @param {string} [filename] - Optional output filename to use.
 */
async function downloadAudio(url, format = "auto", filename) {
  try {
    console.log("Initializing yt-dlp...");

    // Path to the yt-dlp binary
    const ytDlpPath = path.join(__dirname, "yt-dlp");

    // Download yt-dlp on the first run if it is missing
    if (!fs.existsSync(ytDlpPath)) {
      console.log("First run detected: downloading yt-dlp (this may take a moment)...");
      try {
        await YTDlpWrap.downloadFromGithub(ytDlpPath);
        console.log("yt-dlp installed successfully!");
      } catch (downloadError) {
        console.error("Failed to download yt-dlp:", downloadError.message);
        throw downloadError;
      }
    }

    // Create a new wrapper instance bound to the local binary
    const ytDlpWrap = new YTDlpWrap(ytDlpPath);

    console.log("Fetching video information...");

    // Fetch metadata before downloading
    const videoInfo = await ytDlpWrap.getVideoInfo(url);
    const videoTitle = videoInfo.title.replace(/[<>:"/\\|?*]+/g, ""); // Remove restricted characters

    console.log(`Video found: "${videoTitle}"`);

    // Create the downloads directory when missing
    const downloadsDir = path.join(__dirname, "downloads");
    if (!fs.existsSync(downloadsDir)) {
      fs.mkdirSync(downloadsDir, { recursive: true });
    }

    // Pick the final output name
    const outputFilename = filename || `${videoTitle}`;
    const outputPath = path.resolve(downloadsDir, outputFilename);

    console.log("Download started...\n");

    // Arguments passed to the yt-dlp binary
    const options = [
      url,
      "-o",
      `${outputPath}.%(ext)s`, // Destination pattern
      "--no-warnings",
      "--no-check-certificates",
      "--newline", // Emit progress updates on separate lines
      "--progress", // Enable download progress
    ];

    // Add conversion arguments when MP3 output is requested
    if (format === "mp3") {
      const hasFFmpeg = checkFFmpeg();
      if (!hasFFmpeg) {
        console.log(
          "⚠️  FFmpeg not found. Falling back to the best available format (no conversion)."
        );
        console.log("Install FFmpeg to enable MP3 conversion:");
        console.log("  macOS: brew install ffmpeg");
        console.log("  or run the script without the format parameter\n");
        options.push("-f", "bestaudio");
      } else {
        options.push(
          "-x", // Extract audio
          "--audio-format", "mp3",
          "--audio-quality", "0" // Best quality
        );
      }
    } else {
      // Best available format when no conversion is requested
      options.push("-f", "bestaudio");
      options.push("--prefer-free-formats");
    }

    // Spawn the process directly to stream progress updates
    const ytDlpProcess = spawn(ytDlpPath, options);

    let lastProgress = "";

    // Process stdout to render progress feedback
    ytDlpProcess.stdout.on("data", (data) => {
      const output = data.toString();
      const lines = output.split("\n");

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        // Render download progress
        if (trimmed.includes("[download]") && trimmed.includes("%")) {
          process.stdout.write(`\r${trimmed}`);
          lastProgress = trimmed;
        }
        // Display post-processing stages
        else if (
          trimmed.includes("[ExtractAudio]") ||
          trimmed.includes("[Merger]") ||
          trimmed.includes("[ffmpeg]")
        ) {
          if (lastProgress) {
            console.log(""); // Move to the next line after progress output
            lastProgress = "";
          }
          console.log(`  ${trimmed}`);
        }
        // Any other notable events
        else if (trimmed.startsWith("[") && !trimmed.includes("WARNING")) {
          if (lastProgress) {
            console.log("");
            lastProgress = "";
          }
          console.log(`  ${trimmed}`);
        }
      }
    });

    ytDlpProcess.stderr.on("data", (data) => {
      const error = data.toString();
      if (!error.includes("WARNING") && error.trim()) {
        if (lastProgress) {
          console.log("");
          lastProgress = "";
        }
        console.error(error);
      }
    });

    // Await the process completion
    await new Promise((resolve, reject) => {
      ytDlpProcess.on("close", (code) => {
        if (lastProgress) {
          console.log("");
        }
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`yt-dlp exited with code ${code}`));
        }
      });
    });

    console.log(`\n✅ Audio downloaded successfully!`);
    console.log(`📁 Saved to: ${downloadsDir}`);

    // Display the saved file name
    const files = fs
      .readdirSync(downloadsDir)
      .filter((f) => f.startsWith(videoTitle));
    if (files.length > 0) {
      console.log(`📄 File name: ${files[0]}`);
    }
  } catch (error) {
    console.error(
      "\n❌ An error occurred during the download:",
      error.message
    );

    // Extra details for debugging
    if (error.stderr) {
      console.error("Error details:", error.stderr);
    }
  }
}

// --- Usage example ---
const args = process.argv.slice(2);
const videoUrl = args[0];
const format = args[1] || "auto"; // Best available format by default

if (!videoUrl) {
  console.log("🎵 YouTube Audio Downloader");
  console.log("\nUsage:");
  console.log('  node index.js "URL" [format]');
  console.log("\nParameters:");
  console.log("  URL    - YouTube video link");
  console.log("  format - optional audio format:");
  console.log("           • auto (default) - best available format");
  console.log("           • mp3  - convert to MP3 (requires FFmpeg)");
  console.log("\nExamples:");
  console.log('  node index.js "https://www.youtube.com/watch?v=dQw4w9WgXcQ"');
  console.log(
    '  node index.js "https://www.youtube.com/watch?v=dQw4w9WgXcQ" mp3'
  );
} else {
  // Kick off the download with the provided arguments
  downloadAudio(videoUrl, format);
}
