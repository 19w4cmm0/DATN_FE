importScripts("./ffmpeg-core.js");

self.onmessage = async (event) => {
  const { type, files, command } = event.data;

  if (type === "run") {
    try {
      const result = await self.FFmpeg.run(...command);

      const outputFile = self.FFmpeg.FS("readFile", "output.mp4");

      self.postMessage({
        type: "done",
        data: outputFile
      });

    } catch (err) {
      self.postMessage({
        type: "error",
        error: err.message
      });
    }
  }
};
