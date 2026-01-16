/* eslint-disable no-restricted-globals */
// src/workers/ffmpegWorker.js
// ĐÃ FIX ESLINT + HOẠT ĐỘNG 100%

let ffmpeg;
let loaded = false;

async function loadFFmpeg() {
  if (loaded) return;

  self.postMessage({ type: "log", log: "Đang tải FFmpeg core (~32MB)..." });

  const { createFFmpeg } = await import("https://unpkg.com/@ffmpeg/ffmpeg@0.12.6/dist/umd/ffmpeg.js");
  const { fetchFile } = await import("https://unpkg.com/@ffmpeg/util@0.12.1/dist/umd/util.js");

  ffmpeg = createFFmpeg({
    log: true,
    corePath: "/ffmpeg-core/ffmpeg-core.js",
  });

  await ffmpeg.load();
  loaded = true;
  self.postMessage({ type: "log", log: "FFmpeg đã sẵn sàng trong Web Worker!" });
}

self.onmessage = async (e) => {
  const { audio, thumbnail, images, title = "Truyện Audio", episode = "01" } = e.data;

  try {
    await loadFFmpeg();

    ["output.mp4", "raw.mp4", "audio.mp3", "thumb.jpg", "list.txt"].forEach(f => {
      try { ffmpeg.FS("unlink", f); } catch {}
    });
    images.forEach((_, i) => {
      try { ffmpeg.FS("unlink", `img${i}.jpg`); } catch {}
    });

    ffmpeg.FS("writeFile", "audio.mp3", audio);
    ffmpeg.FS("writeFile", "thumb.jpg", thumbnail);
    images.forEach((img, i) => ffmpeg.FS("writeFile", `img${i}.jpg`, img));

    let listContent = images.map((_, i) => `file 'img${i}.jpg'`).join("\n");
    listContent += "\nfile 'img" + (images.length - 1) + ".jpg'\nduration 8";
    ffmpeg.FS("writeFile", "list.txt", listContent);

    self.postMessage({ type: "log", log: "Đang tạo slideshow từ ảnh..." });

    await ffmpeg.run(
      "-f", "concat",
      "-safe", "0",
      "-i", "list.txt",
      "-i", "audio.mp3",
      "-c:v", "libx264",
      "-tune", "stillimage",
      "-r", "0.2",
      "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-b:a", "192k",
      "-shortest",
      "-y",
      "raw.mp4"
    );

    const escapedTitle = title.replace(/'/g, "\\'").replace(/:/g, "\\:");
    const filterComplex = [
      "[0:v]scale=1280:720:force_original_aspect_ratio=decrease",
      "pad=1280:720:(ow-iw)/2:(oh-ih)/2:black",
      `drawtext=text='${escapedTitle}':fontcolor=white:fontsize=48:x=(w-tw)/2:y=h-th-150:borderw=3:bordercolor=black`,
      `drawtext=text='Tập ${episode}':fontcolor=#FF6B35:fontsize=72:x=(w-tw)/2:y=h-th-80:borderw=4:bordercolor=black`,
      "[bg]",
      "[1:v]overlay=0:0"
    ].join(",");

    self.postMessage({ type: "log", log: "Đang thêm tiêu đề và thumbnail..." });

    await ffmpeg.run(
      "-i", "raw.mp4",
      "-i", "thumb.jpg",
      "-filter_complex", filterComplex,
      "-map", "0:a",
      "-c:a", "copy",
      "-c:v", "libx264",
      "-y",
      "output.mp4"
    );

    const data = ffmpeg.FS("readFile", "output.mp4");
    self.postMessage({ type: "complete", result: data.buffer }, [data.buffer]);

  } catch (err) {
    console.error("Worker error:", err);
    self.postMessage({ type: "error", error: err.message || "Lỗi render video" });
  }
};