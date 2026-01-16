// module.exports = function(app) {
//   app.use(function(req, res, next) {
//     res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
//     res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
//     next();
//   });
// };
module.exports = function(app) {
  app.use(function(req, res, next) {
    const url = req.url.toLowerCase();

    // Chỉ bật COOP + COEP cho file FFmpeg WASM (cần thiết để chạy)
    if (
      url.includes("ffmpeg-core.js") ||
      url.includes("ffmpeg-core.wasm") ||
      url.includes("@ffmpeg")
    ) {
      res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
      res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    }
    // Các file khác (video, ảnh, api, html...) thì để nguyên → video sẽ chạy ngon

    next();
  });
};