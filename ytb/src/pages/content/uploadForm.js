import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  Upload,
  Progress,
  Button,
  Input,
  message,
  Card,
  Select,
  Radio,
} from "antd";
import {
  PlayCircleOutlined,
  PictureOutlined,
  FileTextOutlined,
  EditOutlined,
  CheckCircleOutlined,
  UploadOutlined,
  AudioOutlined,
  SoundOutlined,
  DownloadOutlined,
  PauseCircleOutlined,
  MergeCellsOutlined,
  LaptopOutlined,
  CloudServerOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { useSearchParams, useNavigate } from "react-router-dom";
import getCookie from "../../component/GetCookie/index";
import ThumbnailEditor, { generateThumbnailWithText } from "./ThumbnailEditor";
import ModernStepIndicator from "../../component/UI/modernStepIndicator";
import { useTheme } from "../../utils/ThemeContext";
import Loader from "../../component/UI/loader";
// Import FFmpeg
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import Cropper from "react-easy-crop";
import { ScissorOutlined, CloseOutlined } from "@ant-design/icons";
import "./uploadForm.scss";

const { TextArea } = Input;
const { Option } = Select;

const UploadForm = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(null);
  const [novel, setNovel] = useState(null);
  const { theme } = useTheme();

  // Step management
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Choose audio or text
  const [contentType, setContentType] = useState(null); // 'audio' or 'text'

  // Step 2a: If text - choose method and input
  const [textInputMethod, setTextInputMethod] = useState(null); // 'file' or 'paste'
  const [text, setText] = useState("");
  const [storyFile, setStoryFile] = useState(null);

  // Step 2b: TTS Processing
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState("vi-VN-Standard-A");
  const [rate, setRate] = useState("0.92");
  const [pitch, setPitch] = useState("-3st");
  const [isGeneratingTTS, setIsGeneratingTTS] = useState(false);
  const [ttsSessionId, setTtsSessionId] = useState(null);
  const [ttsSegments, setTtsSegments] = useState([]);
  const [ttsProgress, setTtsProgress] = useState(0);
  const [ttsStatus, setTtsStatus] = useState("");
  const [currentPlayingIndex, setCurrentPlayingIndex] = useState(null);
  const [isMerging, setIsMerging] = useState(false);
  const [mergedReady, setMergedReady] = useState(false);

  // Step 2: Audio (uploaded or generated)
  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioPreviewReady, setAudioPreviewReady] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0); // Lưu thời lượng audio
  const maxClientDuration = 600; // 10 phút = 600 giây (tùy chỉnh thoải mái)
  const isAudioTooLongForClient = audioDuration > maxClientDuration;

  // Step 3: Video info
  const [videoTitle, setVideoTitle] = useState("");
  const [episodeNumber, setEpisodeNumber] = useState("");
  const [description, setDescription] = useState("");

  // Step 4: Thumbnail
  const [imageFile, setImageFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [isEditingThumbnail, setIsEditingThumbnail] = useState(false);
  const [thumbnailSettings, setThumbnailSettings] = useState({
    titlePosition: "top",
    episodePosition: "top-left",
    titleColor: "#EFDF9A",
    titleStroke: "#000000",
    episodeColor: "#ffffff",
    episodeBgColor: "#ff6b35",
    titleFont: "Arial",
    episodeFont: "Arial",
    titleSize: 20,
    episodeSize: 20,
    overlayColor: "#000000",
    overlayOpacity: 0.6,
    titleBgColor: "transparent",
    titleBgOpacity: 0.8,
  });
  // BƯỚC 4.5: UPLOAD + CẮT THUMBNAIL THEO TỈ LỆ CHÍNH XÁC
  const [isCropping, setIsCropping] = useState(false);
  const [cropperImage, setCropperImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(null); // null = chưa chọn
  const [thumbnailRatioValid, setThumbnailRatioValid] = useState(false); // kiểm tra tỉ lệ

  // Step 5: Content images
  const [contentImages, setContentImages] = useState([]);

  // Step 6: Final Processing & RENDER MODE
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [contentId, setContentId] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [renderMode, setRenderMode] = useState("client"); // 'server' | 'client'

  // FFmpeg Refs
  const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
  const ffmpegRef = useRef(new FFmpeg());
  const [renderedVideo, setRenderedVideo] = useState(null);

  const canvasRef = useRef(null);
  const audioRefs = useRef([]);
  const pollingInterval = useRef(null);

  useEffect(() => {
    const tokenUser = getCookie("tokenUser");
    setToken(tokenUser);
  }, []);

  // --- LOGIC FFMPEG CLIENT SIDE ---
  const loadFfmpeg = async () => {
    const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
    const ffmpeg = ffmpegRef.current;

    ffmpeg.on("log", ({ message }) => console.log(message));
    ffmpeg.on("progress", ({ progress }) =>
      setProgress(Math.round(progress * 100))
    );

    if (!ffmpeg.loaded) {
      try {
        await ffmpeg.load({
          coreURL: await toBlobURL(
            `${baseURL}/ffmpeg-core.js`,
            "text/javascript"
          ),
          wasmURL: await toBlobURL(
            `${baseURL}/ffmpeg-core.wasm`,
            "application/wasm"
          ),
        });
        setFfmpegLoaded(true);
        message.success("Đã tải module xử lý video trình duyệt");
      } catch (error) {
        console.error(error);
        message.error("Lỗi tải FFmpeg. Vui lòng kiểm tra headers server.");
      }
    }
  };

  // Preload FFmpeg ở bước 5
  useEffect(() => {
    if (currentStep >= 5 && renderMode === "client" && !ffmpegLoaded) {
      loadFfmpeg();
    }
  }, [currentStep, renderMode]);
  // const handleClientRender = async () => {
  //   setIsProcessing(true);
  //   setStatus("Đang khởi tạo FFmpeg...");
  //   setProgress(5);

  //   const ffmpeg = ffmpegRef.current;
  //   if (!ffmpeg.loaded) await loadFfmpeg();

  //   try {
  //     // 1. XÁC ĐỊNH KÍCH THƯỚC VIDEO THEO TỈ LỆ
  //     const videoSize = {
  //       "16:9": { width: 1280, height: 720 },
  //       "9:16": { width: 720, height: 1280 },
  //       "1:1": { width: 1080, height: 1080 },
  //     };

  //     const size = videoSize[aspectRatio] || videoSize["16:9"];
  //     const filterScale = `scale=${size.width}:${size.height}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${size.width}:${size.height}:(ow-iw)/2:(oh-ih)/2:black`;

  //     setStatus("Đang chuẩn bị file...");

  //     // 2. Viết audio
  //     await ffmpeg.writeFile("audio.mp3", await fetchFile(audioFile));

  //     // 3. Chuẩn bị tất cả ảnh (thumbnail + contentImages)
  //     let allImages = [];

  //     // Luôn có thumbnail (đã cắt đúng tỉ lệ)
  //     if (imageFile) {
  //       allImages.push(imageFile);
  //     }

  //     // Thêm các ảnh minh họa (nếu có)
  //     if (contentImages && contentImages.length > 0) {
  //       allImages = allImages.concat(contentImages);
  //     }

  //     // Nếu không có ảnh nào → dùng thumbnail làm ảnh duy nhất
  //     if (allImages.length === 0) {
  //       throw new Error("Không có ảnh để render!");
  //     }

  //     // 4. Viết tất cả ảnh vào FFmpeg
  //     for (let i = 0; i < allImages.length; i++) {
  //       const imgData = await fetchFile(allImages[i]);
  //       await ffmpeg.writeFile(`img${i}.jpg`, imgData);
  //     }

  //     // 5. Tính thời gian mỗi ảnh (chia đều)
  //     const duration = audioDuration || 60;
  //     const durationPerImage = duration / allImages.length;

  //     // 6. Tạo file list.txt cho concat filter
  //     let listContent = "";
  //     for (let i = 0; i < allImages.length; i++) {
  //       listContent += `file 'img${i}.jpg'\n`;
  //       listContent += `duration ${durationPerImage.toFixed(3)}\n`;
  //     }
  //     // Lặp lại ảnh cuối để tránh lỗi
  //     listContent += `file 'img${allImages.length - 1}.jpg'`;

  //     await ffmpeg.writeFile("list.txt", listContent);

  //     setStatus("Đang render video (đúng tỉ lệ " + aspectRatio + ")...");

  //     // 7. LỆNH FFMPEG SIÊU TỐI ƯU – CHẠY MƯỢT MỌI TỈ LỆ
  //     const result = await ffmpeg.exec([
  //       "-f",
  //       "concat",
  //       "-safe",
  //       "0",
  //       "-i",
  //       "list.txt",
  //       "-i",
  //       "audio.mp3",

  //       // Áp dụng scale + pad đúng tỉ lệ, giữ chất lượng cao
  //       "-vf",
  //       filterScale + ",format=yuv420p",

  //       // Tối ưu tốc độ + RAM
  //       "-c:v",
  //       "libx264",
  //       "-preset",
  //       "ultrafast",
  //       "-tune",
  //       "stillimage",
  //       "-r",
  //       "24", // 24fps là đủ mượt cho ảnh tĩnh
  //       "-c:a",
  //       "aac",
  //       "-b:a",
  //       "192k",
  //       "-shortest",
  //       "-y",
  //       "output.mp4",
  //     ]);

  //     if (result !== 0) {
  //       throw new Error("FFmpeg lỗi: " + result);
  //     }

  //     setStatus("Đang xuất video...");

  //     const data = await ffmpeg.readFile("output.mp4");
  //     const videoBlob = new Blob([data.buffer], { type: "video/mp4" });
  //     const videoUrl = URL.createObjectURL(videoBlob);

  //     setPreviewUrl(videoUrl);
  //     setProgress(100);
  //     setStatus("Render thành công! Video đã sẵn sàng");
  //     setIsProcessing(false);

  //     message.success({
  //       content: `Video ${aspectRatio} đã được tạo thành công!`,
  //       duration: 5,
  //     });
  //   } catch (error) {
  //     console.error("Render lỗi:", error);
  //     setStatus("Lỗi render: " + error.message);
  //     setIsProcessing(false);
  //     message.error("Render thất bại. Hãy thử Server Render nếu video dài!");
  //   }
  // };
  const handleClientRender = async () => {
    setIsProcessing(true);
    setStatus("Đang khởi tạo FFmpeg...");
    setProgress(10);

    const ffmpeg = ffmpegRef.current;

    // Sửa đúng cú pháp: phải dùng if đầy đủ
    if (!ffmpeg.loaded) {
      await loadFfmpeg();
    }

    try {
      // 1. Nạp audio
      await ffmpeg.writeFile("audio.mp3", await fetchFile(audioFile));

      // 2. Gom tất cả ảnh (thumbnail + content images)
      const images = [];
      if (imageFile) images.push(imageFile);
      if (contentImages?.length > 0) images.push(...contentImages);

      if (images.length === 0) {
        throw new Error("Không có ảnh nào để render!");
      }

      // 3. Viết tất cả ảnh song song → cực nhanh
      await Promise.all(
        images.map((file, i) =>
          fetchFile(file).then((data) => ffmpeg.writeFile(`img${i}.jpg`, data))
        )
      );

      // 4. Tính thời lượng mỗi ảnh + tạo list.txt chuẩn tuyệt đối
      const totalDuration = audioDuration || 60;
      const durationPerImg = Number((totalDuration / images.length).toFixed(3));

      let listContent = "";
      for (let i = 0; i < images.length; i++) {
        listContent += `file 'img${i}.jpg'\n`;
        listContent += `duration ${durationPerImg}\n`;
      }
      listContent += `file 'img${images.length - 1}.jpg'\n`; // có \n cuối cùng

      await ffmpeg.writeFile("list.txt", listContent);

      setStatus("Đang xuất video...");
      setProgress(60);

      // 5. LỆNH FFMPEG NHANH NHẤT, ỔN ĐỊNH NHẤT 2025
      const result = await ffmpeg.exec([
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        "list.txt",
        "-i",
        "audio.mp3",

        // Chỉ cần format, không scale gì cả vì ảnh đã đúng tỉ lệ rồi!
        "-vf",
        "format=yuv420p",

        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-tune",
        "stillimage",
        "-crf",
        "23",
        "-r",
        "24",
        "-pix_fmt",
        "yuv420p",

        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-ac",
        "2",

        "-shortest",
        "-movflags",
        "+faststart",
        "-fflags",
        "+genpts",
        "-avoid_negative_ts",
        "make_zero",
        "-max_muxing_queue_size",
        "2048",
        "-y",
        "output.mp4",
      ]);

      if (result !== 0) {
        throw new Error(`FFmpeg lỗi (code ${result})`);
      }

      setStatus("Đang xuất video...");
      setProgress(95);

      const data = await ffmpeg.readFile("output.mp4");
      const blob = new Blob([data.buffer], { type: "video/mp4" });
      const file = new File([blob], "client_video.mp4", { type: "video/mp4" });
      const url = URL.createObjectURL(blob);

      setRenderedVideo(blob);
      setPreviewUrl(url);
      setProgress(100);
      setStatus("Render thành công!");
      setIsProcessing(false);

      const formData = new FormData();
      formData.append("video", file);
      formData.append("aspectRatio", aspectRatio);

      if (videoTitle) formData.append("videoTitle", videoTitle);
      if (episodeNumber) formData.append("episodeNumber", episodeNumber);
      if (description) formData.append("description", description);
      if (text) formData.append("text", text);
      if (novel) formData.append("novelId", novel._id);
      if (novel) formData.append("novelTitle", novel.title);

      await axios.post(
        "http://localhost:5000/api/chapter/upload-client-video",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );
      message.success({
        content: `Video ${aspectRatio} đã được tạo thành công!`,
        duration: 6,
      });
    } catch (error) {
      console.error("Render lỗi:", error);
      setStatus("Lỗi: " + error.message);
      setIsProcessing(false);
      message.error(
        "Render thất bại. Audio lớn hơn 10 phút thì nên dùng Server Render nha!"
      );
    }
  };
  useEffect(() => {
    const fetchNovelData = async () => {
      const novelId = searchParams.get("novelId");
      if (novelId) {
        try {
          const response = await axios.get(
            `http://localhost:5000/api/novel/getNovelById/${novelId}`
          );
          const novelData = response.data;
          setNovel(novelData);
          setVideoTitle(novelData.title || "");
          setDescription(novelData.description || "");
          setEpisodeNumber(String(novelData.chapter + 1).padStart(2, "0"));

          if (novelData.thumbnail) {
            const imgRes = await fetch(novelData.thumbnail);
            const blob = await imgRes.blob();
            const file = new File([blob], "thumbnail.jpg", { type: blob.type });
            setImageFile(file);
          }
        } catch (error) {
          console.error("Error fetching novel:", error);
        }
      }
    };
    fetchNovelData();
  }, [searchParams, token]);

  // Generate thumbnail preview whenever dependencies change
  useEffect(() => {
    if (imageFile && (videoTitle || episodeNumber)) {
      generateThumbnailWithText(
        imageFile,
        videoTitle,
        episodeNumber,
        thumbnailSettings,
        canvasRef,
        aspectRatio
      ).then((url) => {
        if (thumbnailPreview) {
          URL.revokeObjectURL(thumbnailPreview);
        }
        setThumbnailPreview(url);
      });
    } else if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setThumbnailPreview(url);
    }

    return () => {
      if (thumbnailPreview) {
        URL.revokeObjectURL(thumbnailPreview);
      }
    };
  }, [imageFile, videoTitle, episodeNumber, thumbnailSettings]);

  const handleContentImagesChange = (info) => {
    const files = info.fileList.map((file) => file.originFileObj || file);
    setContentImages(files.filter(Boolean));
  };

  const handleThumbnailClick = () => {
    if (thumbnailPreview) {
      setIsEditingThumbnail(true);
    }
  };

  const handleThumbnailSave = ({ title, episode, settings }) => {
    setVideoTitle(title);
    setEpisodeNumber(episode);
    setThumbnailSettings(settings);
    setIsEditingThumbnail(false);
  };

  const handleThumbnailCancel = () => {
    setIsEditingThumbnail(false);
  };

  // Load available voices
  useEffect(() => {
    loadVoices();
  }, []);

  const loadVoices = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/tts/voices");
      if (response.data.success) {
        setVoices(response.data.voices);
      }
    } catch (error) {
      console.error("Error loading voices:", error);
      message.error("Không thể tải danh sách giọng đọc");
    }
  };

  // Poll for TTS segment status
  useEffect(() => {
    if (ttsSessionId && ttsSegments.length > 0 && !mergedReady) {
      pollingInterval.current = setInterval(async () => {
        try {
          const response = await axios.get(
            `http://localhost:5000/api/tts/status/${ttsSessionId}`
          );

          if (response.data.success) {
            const {
              completedSegments,
              totalSegments,
              segments: updatedSegments,
            } = response.data;

            setTtsSegments(updatedSegments);
            setTtsProgress(
              Math.round((completedSegments / totalSegments) * 100)
            );

            if (completedSegments === totalSegments) {
              clearInterval(pollingInterval.current);
              setIsGeneratingTTS(false);
              setTtsStatus("✅ Tất cả đoạn audio đã hoàn thành!");
              message.success("Tất cả đoạn audio đã hoàn thành!");
            }
          }
        } catch (error) {
          console.error("Error polling status:", error);
        }
      }, 2000);

      return () => {
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current);
        }
      };
    }
  }, [ttsSessionId, ttsSegments.length, mergedReady]);

  // Generate TTS from text using the actual API
  const handleGenerateTTS = async () => {
    setIsGeneratingTTS(true);
    setTtsProgress(0);
    setTtsStatus("Đang gửi văn bản đến server...");

    const formData = new FormData();
    if (storyFile) {
      formData.append("file", storyFile);
    } else if (text) {
      formData.append("text", text);
    }
    formData.append("voice", selectedVoice);
    formData.append("rate", rate);
    formData.append("pitch", pitch);

    try {
      setTtsProgress(10);
      setTtsStatus("Đang xử lý văn bản...");

      const response = await axios.post(
        "http://localhost:5000/api/tts/process",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response.data.success) {
        setTtsSessionId(response.data.sessionId);
        setTtsSegments(
          response.data.segments.map((seg, idx) => ({
            ...seg,
            status: "pending",
          }))
        );

        const segmentCount = response.data.totalSegments;
        let statusMsg = "";
        if (segmentCount === 1) {
          statusMsg = "Văn bản ngắn, đang tạo giọng đọc...";
        } else {
          statusMsg = `Đang xử lý ${segmentCount} đoạn văn bản...`;
        }

        setTtsStatus(statusMsg);
        message.success(statusMsg);
      }
    } catch (error) {
      console.error("TTS Error:", error);
      setTtsStatus(
        `❌ Lỗi: ${error.response?.data?.error || "Không thể tạo TTS"}`
      );
      setIsGeneratingTTS(false);
      message.error("Có lỗi xảy ra khi tạo giọng đọc");
    }
  };

  const handlePlaySegment = (index) => {
    if (currentPlayingIndex === index) {
      audioRefs.current[index]?.pause();
      setCurrentPlayingIndex(null);
    } else {
      audioRefs.current.forEach((audio) => audio?.pause());
      audioRefs.current[index]?.play();
      setCurrentPlayingIndex(index);
    }
  };

  const handleDownloadSegment = (index) => {
    window.open(
      `http://localhost:5000/api/tts/segment/${ttsSessionId}/${index}/download`,
      "_blank"
    );
  };

  const handleMergeAll = async () => {
    setIsMerging(true);
    setTtsStatus("Đang ghép các đoạn audio...");

    try {
      const response = await axios.post(
        `http://localhost:5000/api/tts/merge/${ttsSessionId}`
      );

      if (response.data.success) {
        setMergedReady(true);
        setTtsStatus("✅ Đã ghép tất cả các đoạn audio!");

        // Download merged audio as file
        const audioResponse = await fetch(
          `http://localhost:5000/api/tts/download/${ttsSessionId}`
        );
        const audioBlob = await audioResponse.blob();
        const audioFile = new File([audioBlob], "merged_audio.mp3", {
          type: "audio/mpeg",
        });

        setAudioFile(audioFile);
        setAudioUrl(URL.createObjectURL(audioBlob));
        setAudioPreviewReady(true);

        message.success("Đã ghép tất cả các đoạn audio!");
      }
    } catch (error) {
      console.error("Error merging:", error);
      setTtsStatus(`❌ Lỗi khi ghép audio: ${error.message}`);
      message.error("Có lỗi xảy ra khi ghép audio");
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownloadSingleSegment = async () => {
    if (ttsSegments.length === 1 && ttsSegments[0].status === "completed") {
      try {
        const audioResponse = await fetch(
          `http://localhost:5000/api/tts/segment/${ttsSessionId}/0/download`
        );
        const audioBlob = await audioResponse.blob();
        const audioFile = new File([audioBlob], "audio.mp3", {
          type: "audio/mpeg",
        });

        setAudioFile(audioFile);
        setAudioUrl(URL.createObjectURL(audioBlob));
        setAudioPreviewReady(true);

        message.success("Audio đã sẵn sàng!");
      } catch (error) {
        console.error("Error downloading audio:", error);
        message.error("Có lỗi xảy ra khi tải audio");
      }
    }
  };

  // Auto-download when single segment completes
  useEffect(() => {
    if (
      ttsSegments.length === 1 &&
      ttsSegments[0].status === "completed" &&
      !audioPreviewReady
    ) {
      handleDownloadSingleSegment();
    }
  }, [ttsSegments]);

  // Poll for video processing status (SERVER RENDER ONLY)
  useEffect(() => {
    if (!contentId || renderMode === "client") return;
    const id = setInterval(async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/chapter/${contentId}`
        );
        const data = res.data;
        if (data.status === "ready_video" || data.status === "preview") {
          setPreviewUrl(data.previewUrl);
          setStatus("✅ Video đã sẵn sàng để xem trước");
          setProgress(100);
          setIsProcessing(false);
          clearInterval(id);
        } else {
          setStatus(`Trạng thái hiện tại: ${data.status}`);
          setProgress((prev) => (prev < 90 ? prev + 10 : prev));
        }
      } catch (err) {
        setStatus("❌ Lỗi khi kiểm tra trạng thái");
        setProgress(0);
        setIsProcessing(false);
        clearInterval(id);
      }
    }, 5000);
    return () => clearInterval(id);
  }, [contentId, renderMode]);

  const handleSubmit = async () => {
    setCurrentStep(6);

    // Kiem tra mode
    if (renderMode === "client") {
      handleClientRender();
      return;
    }

    // SERVER RENDER
    setIsProcessing(true);
    setStatus("Đang xử lý...");
    setProgress(10);

    const formData = new FormData();
    if (storyFile) formData.append("file", storyFile);
    else if (text) formData.append("text", text);

    if (audioFile) formData.append("audio", audioFile);
    formData.append("aspectRatio", aspectRatio || "16:9");

    const appendAndSend = (blob) => {
      formData.append("image", blob, "thumbnail.jpg");
      contentImages.forEach((img, idx) => {
        formData.append("image", img, `content_${idx}.jpg`);
      });
      sendFormData(formData);
    };

    if (imageFile && (videoTitle || episodeNumber)) {
      const canvas = canvasRef.current;
      canvas.toBlob((blob) => appendAndSend(blob), "image/jpeg", 0.9);
    } else if (imageFile) {
      formData.append("image", imageFile);
      contentImages.forEach((img, idx) => {
        formData.append("image", img, `content_${idx}.jpg`);
      });

      sendFormData(formData);
    } else if (novel?.thumbnail) {
      try {
        const imgRes = await fetch(novel.thumbnail);
        const blob = await imgRes.blob();
        const file = new File([blob], "thumbnail.jpg", { type: blob.type });

        const url = await generateThumbnailWithText(
          file,
          videoTitle,
          episodeNumber,
          thumbnailSettings,
          canvasRef
        );

        const canvas = canvasRef.current;
        canvas.toBlob((blob) => appendAndSend(blob), "image/jpeg", 0.9);
      } catch (err) {
        console.error("Lỗi lấy thumbnail từ novel:", err);
        sendFormData(formData);
      }
    } else {
      sendFormData(formData);
    }
  };

  const sendFormData = async (formData) => {
    if (videoTitle) formData.append("videoTitle", videoTitle);
    if (episodeNumber) formData.append("episodeNumber", episodeNumber);
    if (description) formData.append("description", description);
    if (novel) formData.append("novelId", novel._id);
    if (novel) formData.append("novelTitle", novel.title);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/chapter/upload",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );
      setStatus("Đã gửi xử lý. Vui lòng chờ render video...");
      setContentId(response.data.chapterId);
      setProgress(30);
    } catch (error) {
      setStatus(`Lỗi: ${error.response?.data?.error || "Unknown error"}`);
      setProgress(0);
      setIsProcessing(false);
    }
  };

  const canGoToNextStep = () => {
    switch (currentStep) {
      case 1:
        return contentType !== null;
      case 2:
        if (contentType === "audio") {
          return audioFile !== null && audioPreviewReady;
        } else {
          const hasTextInput =
            (textInputMethod === "file" && storyFile) ||
            (textInputMethod === "paste" && text.trim());
          return hasTextInput && audioPreviewReady;
        }
      case 3:
        return videoTitle.trim() && episodeNumber.trim();
      case 4: // Bước chọn tỉ lệ khung hình
        return aspectRatio !== null;
      case 4.5: // Bước upload thumbnail (bắt buộc đúng tỉ lệ)
        return thumbnailRatioValid && imageFile !== null;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const renderStepIndicator = () => {
    return <ModernStepIndicator currentStep={currentStep} theme="light" />;
  };

  // STEP 1
  const renderStep1 = () => (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">
        Chọn loại nội dung đầu vào
      </h2>
      <div className="grid grid-cols-2 gap-6">
        <button
          onClick={() => {
            setContentType("text");
            setAudioPreviewReady(false);
          }}
          className={`p-8 border-2 rounded-lg transition-all hover:shadow-lg ${
            contentType === "text"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 hover:border-blue-300"
          }`}
        >
          <FileTextOutlined className="text-5xl mb-4 text-blue-500" />
          <h3 className="text-xl font-semibold mb-2">Văn bản</h3>
          <p className="text-gray-600">Nhập văn bản và tạo giọng đọc TTS</p>
        </button>

        <button
          onClick={() => {
            setContentType("audio");
            setAudioPreviewReady(false);
          }}
          className={`p-8 border-2 rounded-lg transition-all hover:shadow-lg ${
            contentType === "audio"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 hover:border-blue-300"
          }`}
        >
          <AudioOutlined className="text-5xl mb-4 text-purple-500" />
          <h3 className="text-xl font-semibold mb-2">Audio</h3>
          <p className="text-gray-600">Upload file audio có sẵn</p>
        </button>
      </div>
    </div>
  );

  // STEP 2
  const renderStep2 = () => {
    if (contentType === "text") {
      return (
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-center">
            Nhập văn bản và tạo giọng đọc
          </h2>

          {!textInputMethod && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 text-center">
                Chọn cách nhập văn bản:
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setTextInputMethod("file")}
                  className="p-6 border-2 border-gray-300 rounded-lg hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <UploadOutlined className="text-4xl mb-2 text-blue-500" />
                  <p className="font-semibold">Upload File</p>
                </button>
                <button
                  onClick={() => setTextInputMethod("paste")}
                  className="p-6 border-2 border-gray-300 rounded-lg hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <EditOutlined className="text-4xl mb-2 text-blue-500" />
                  <p className="font-semibold">Paste Văn bản</p>
                </button>
              </div>
            </div>
          )}

          {textInputMethod === "file" && (
            <div className="mb-6">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-400 transition-all">
                <input
                  type="file"
                  accept=".txt"
                  onChange={(e) => setStoryFile(e.target.files[0])}
                  className="hidden"
                  id="text-file-upload"
                />
                <label htmlFor="text-file-upload" className="cursor-pointer">
                  <UploadOutlined className="text-6xl text-gray-400 mb-4" />
                  <p className="text-lg mb-2">Click để chọn file văn bản</p>
                  <p className="text-sm text-gray-500">Hỗ trợ: .txt</p>
                </label>
                {storyFile && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-700 font-semibold">
                      ✓ Đã chọn: {storyFile.name}
                    </p>
                    <Button
                      size="small"
                      onClick={() => setStoryFile(null)}
                      className="mt-2"
                    >
                      Chọn file khác
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {textInputMethod === "paste" && (
            <div className="mb-6">
              <Input.TextArea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Nhập hoặc dán nội dung truyện vào đây..."
                rows={12}
                className="text-base"
                showCount
                maxLength={10000}
              />
            </div>
          )}

          {textInputMethod &&
            ((textInputMethod === "file" && storyFile) ||
              (textInputMethod === "paste" && text.trim())) && (
              <div>
                {!ttsSessionId && (
                  <div className="space-y-4 mb-6 bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">
                      Cài đặt giọng đọc:
                    </h3>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Chọn giọng đọc:
                      </label>
                      <Select
                        value={selectedVoice}
                        onChange={setSelectedVoice}
                        className="w-full"
                        size="large"
                      >
                        {voices.map((voice) => (
                          <Option key={voice.name} value={voice.name}>
                            {voice.name} ({voice.ssmlGender})
                          </Option>
                        ))}
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold mb-2">
                          Tốc độ đọc:
                        </label>
                        <Input
                          value={rate}
                          onChange={(e) => setRate(e.target.value)}
                          placeholder="0.92"
                          size="large"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          VD: 0.8 (chậm), 1.0 (bình thường), 1.2 (nhanh)
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-2">
                          Độ cao giọng:
                        </label>
                        <Input
                          value={pitch}
                          onChange={(e) => setPitch(e.target.value)}
                          placeholder="-3st"
                          size="large"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          VD: -5st (thấp), 0st (bình thường), +5st (cao)
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {!ttsSessionId && (
                  <div className="text-center">
                    <Button
                      type="primary"
                      size="large"
                      icon={<SoundOutlined />}
                      onClick={handleGenerateTTS}
                      className="bg-purple-500 hover:bg-purple-600"
                    >
                      Tạo giọng đọc TTS
                    </Button>
                  </div>
                )}

                {isGeneratingTTS && (
                  <div className="text-center py-8 bg-purple-50 border border-purple-200 rounded-lg">
                    <Loader theme={theme} />
                    <h3 className="text-lg font-semibold mb-4">{ttsStatus}</h3>
                    <div className="max-w-md mx-auto">
                      <Progress
                        percent={ttsProgress}
                        status="active"
                        strokeColor="#a855f7"
                      />
                    </div>
                  </div>
                )}

                {ttsSessionId && ttsSegments.length > 1 && (
                  <div className="space-y-4 mb-6">
                    <h3 className="text-lg font-semibold mb-3">
                      Chi tiết các đoạn ({ttsSegments.length} đoạn):
                    </h3>
                    {ttsSegments.map((segment, index) => (
                      <Card
                        key={index}
                        className={`border ${
                          segment.status === "completed"
                            ? "bg-green-50 border-green-200"
                            : segment.status === "processing"
                            ? "bg-blue-50 border-blue-200"
                            : "bg-gray-50 border-gray-200"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <span className="font-semibold mr-2">
                                Đoạn {index + 1}:
                              </span>
                              {segment.status === "completed" && (
                                <CheckCircleOutlined className="text-green-500 text-lg" />
                              )}
                              {segment.status === "processing" && (
                                <Loader theme={theme} />
                              )}
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {segment.text}
                            </p>
                          </div>

                          {segment.status === "completed" && (
                            <div className="flex gap-2 ml-4">
                              <Button
                                icon={
                                  currentPlayingIndex === index ? (
                                    <PauseCircleOutlined />
                                  ) : (
                                    <PlayCircleOutlined />
                                  )
                                }
                                onClick={() => handlePlaySegment(index)}
                                type={
                                  currentPlayingIndex === index
                                    ? "primary"
                                    : "default"
                                }
                              >
                                {currentPlayingIndex === index
                                  ? "Dừng"
                                  : "Nghe"}
                              </Button>
                              <Button
                                icon={<DownloadOutlined />}
                                onClick={() => handleDownloadSegment(index)}
                              >
                                Tải
                              </Button>
                              <audio
                                ref={(el) => (audioRefs.current[index] = el)}
                                src={`http://localhost:5000/api/tts/segment/${ttsSessionId}/${index}/download`}
                                onEnded={() => setCurrentPlayingIndex(null)}
                              />
                            </div>
                          )}
                        </div>
                      </Card>
                    ))}

                    {ttsProgress === 100 && !mergedReady && (
                      <div className="text-center mt-6">
                        <Button
                          type="primary"
                          size="large"
                          icon={<MergeCellsOutlined />}
                          onClick={handleMergeAll}
                          loading={isMerging}
                          className="bg-purple-500 hover:bg-purple-600"
                        >
                          Ghép {ttsSegments.length} đoạn thành 1 file
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {audioPreviewReady && audioUrl && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <audio
                        controls
                        className="w-full"
                        onLoadedMetadata={(e) =>
                          setAudioDuration(e.target.duration)
                        }
                      >
                        <source src={audioUrl} type="audio/mpeg" />
                      </audio>
                    </div>
                    <div className="text-center mt-4">
                      <Button
                        size="small"
                        onClick={() => {
                          setAudioPreviewReady(false);
                          setAudioFile(null);
                          setAudioUrl("");
                          setTtsSessionId(null);
                          setTtsSegments([]);
                          setTtsProgress(0);
                          setMergedReady(false);
                        }}
                      >
                        Tạo lại giọng đọc
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
        </div>
      );
    } else {
      return (
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-center">
            Upload file audio
          </h2>

          <div className="mb-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-purple-400 transition-all">
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    setAudioFile(file);
                    const url = URL.createObjectURL(file);
                    setAudioUrl(url);
                    setAudioPreviewReady(true);
                  }
                }}
                className="hidden"
                id="audio-upload"
              />
              <label htmlFor="audio-upload" className="cursor-pointer">
                <AudioOutlined className="text-6xl text-gray-400 mb-4" />
                <p className="text-lg mb-2">Click để chọn file audio</p>
                <p className="text-sm text-gray-500">
                  Hỗ trợ: .mp3, .wav, .m4a, .ogg
                </p>
              </label>
            </div>
          </div>

          {audioPreviewReady && audioFile && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
              <div className="bg-white rounded-lg p-4 shadow-sm mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>File:</strong> {audioFile.name}
                </p>
                <p className="text-sm text-gray-600 mb-3">
                  <strong>Kích thước:</strong>{" "}
                  {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <audio
                  controls
                  className="w-full"
                  onLoadedMetadata={(e) => setAudioDuration(e.target.duration)}
                >
                  <source src={audioUrl} type={audioFile.type} />
                </audio>
              </div>

              <div className="text-center mt-4">
                <Button
                  size="small"
                  onClick={() => {
                    setAudioPreviewReady(false);
                    setAudioFile(null);
                    setAudioUrl("");
                    setText("");
                  }}
                >
                  Chọn file audio khác
                </Button>
              </div>
            </div>
          )}
        </div>
      );
    }
  };

  const renderStep3 = () => (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Thông tin video</h2>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold mb-2">
            Tên video <span className="text-red-500">*</span>
          </label>
          <Input.TextArea
            value={videoTitle}
            onChange={(e) => setVideoTitle(e.target.value)}
            placeholder="Nhập tên video..."
            rows={3}
            maxLength={100}
            showCount
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">
            Số tập <span className="text-red-500">*</span>
          </label>
          <Input
            value={episodeNumber}
            onChange={(e) => setEpisodeNumber(e.target.value)}
            placeholder="VD: 01, 02, 03..."
            className="text-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">
            Mô tả video
          </label>
          <Input.TextArea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Nhập mô tả cho video..."
            rows={4}
            maxLength={500}
            showCount
          />
        </div>
      </div>
    </div>
  );
  // BƯỚC 4: CHỌN TỈ LỆ KHUNG HÌNH
  const renderStep4 = () => (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-8 text-center">
        Chọn tỉ lệ khung hình video
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        {[
          {
            ratio: "16:9",
            label: "YouTube Ngang",
            icon: "w-32 h-20",
            desc: "1280x720 • 1920x1080",
            popular: true,
          },
          {
            ratio: "9:16",
            label: "Shorts / TikTok",
            icon: "w-20 h-32",
            desc: "720x1280 • 1080x1920",
            popular: true,
          },
          {
            ratio: "1:1",
            label: "Vuông Instagram",
            icon: "w-28 h-28",
            desc: "1080x1080",
            popular: false,
          },
        ].map(({ ratio, label, icon, desc, popular }) => (
          <div
            key={ratio}
            onClick={() => {
              setAspectRatio(ratio);
              setImageFile(null); // reset thumbnail khi đổi tỉ lệ
              setThumbnailPreview("");
              setThumbnailRatioValid(false);
            }}
            className={`cursor-pointer relative border-4 rounded-2xl p-8 transition-all text-center
            ${
              aspectRatio === ratio
                ? "border-purple-600 bg-purple-50 shadow-2xl scale-105"
                : "border-gray-300 hover:border-purple-400 hover:shadow-lg"
            }`}
          >
            <div
              className={`bg-gray-800 rounded-lg mx-auto mb-6 border-4 border-dashed border-gray-600 ${icon}`}
            ></div>

            <h3 className="text-xl font-bold text-gray-800">{label}</h3>
            <p className="text-sm text-gray-600 mt-2">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );

  // BƯỚC 4.5: UPLOAD THUMBNAIL – BẮT BUỘC ĐÚNG TỈ LỆ
  const renderStep4_5 = () => {
    const ratioMap = {
      "16:9": 16 / 9,
      "9:16": 9 / 16,
      "1:1": 1,
    };

    const onCropComplete = (croppedArea, croppedAreaPixels) => {
      setCroppedAreaPixels(croppedAreaPixels);
    };

    const createCroppedImage = async () => {
      if (!cropperImage || !croppedAreaPixels) return;

      const image = new Image();
      image.src = cropperImage;

      await new Promise((resolve) => (image.onload = resolve));

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = croppedAreaPixels.width;
      canvas.height = croppedAreaPixels.height;

      ctx.drawImage(
        image,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        croppedAreaPixels.width,
        croppedAreaPixels.height
      );

      canvas.toBlob(
        (blob) => {
          const file = new File([blob], "thumbnail.jpg", {
            type: "image/jpeg",
          });
          setImageFile(file);
          setThumbnailPreview(URL.createObjectURL(file));
          setThumbnailRatioValid(true);
          setIsCropping(false);
          message.success("Thumbnail đã được cắt hoàn hảo!");
        },
        "image/jpeg",
        0.95
      );
    };

    return (
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center">
          Upload Thumbnail – Tỉ lệ:{" "}
          <span className="text-purple-600">{aspectRatio}</span>
        </h2>

        {!thumbnailPreview ? (
          // CHƯA CÓ ẢNH → UPLOAD
          <div
            className="border-4 border-dashed border-purple-400 rounded-3xl p-20 text-center hover:border-purple-600 transition-all cursor-pointer"
            onClick={() =>
              document.getElementById("thumb-upload-initial").click()
            }
          >
            <input
              type="file"
              accept="image/*"
              id="thumb-upload-initial"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setCropperImage(URL.createObjectURL(file));
                  setIsCropping(true);
                }
              }}
            />

            <PictureOutlined className="text-9xl text-purple-400 mb-6" />
            <p className="text-3xl font-bold text-purple-700">
              Click để chọn ảnh
            </p>
            <p className="text-xl text-purple-600 mt-4">
              Sau đó bạn sẽ được cắt theo tỉ lệ {aspectRatio}
            </p>
          </div>
        ) : (
          // ĐÃ CÓ ẢNH → HIỂN THỊ + NÚT CẮT LẠI
          <div className="text-center">
            <div className="inline-block relative">
              <img
                src={thumbnailPreview}
                alt="Thumbnail"
                className="max-h-96 rounded-2xl shadow-2xl border-8 border-purple-600"
                onClick={handleThumbnailClick}
              />
              <button
                onClick={handleThumbnailClick}
                className="absolute top-4 right-4 bg-black bg-opacity-60 hover:bg-opacity-80 text-white p-3 rounded-full transition-all"
              >
                <EditOutlined className="text-lg" />
              </button>
            </div>

            <div className="mt-8 flex justify-center gap-6">
              <Button
                type="primary"
                size="large"
                icon={<ScissorOutlined />}
                onClick={() => setIsCropping(true)}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 h-14 px-10 text-xl font-bold rounded-full shadow-xl"
              >
                Cắt lại ảnh
              </Button>

              <Button
                size="large"
                onClick={() => {
                  setImageFile(null);
                  setThumbnailPreview("");
                  setThumbnailRatioValid(false);
                  setCropperImage(null);
                }}
                className="h-14 px-10 text-xl font-bold border-2 border-purple-600 text-purple-600 hover:bg-purple-50"
              >
                Chọn ảnh khác
              </Button>
            </div>
          </div>
        )}
        <ThumbnailEditor
          isVisible={isEditingThumbnail}
          onCancel={handleThumbnailCancel}
          onSave={handleThumbnailSave}
          imageFile={imageFile}
          initialTitle={videoTitle}
          initialEpisode={episodeNumber}
          initialSettings={thumbnailSettings}
          aspectRatio={aspectRatio}
        />

        {/* MODAL CẮT ẢNH – DÙNG API MỚI NHẤT */}
        {isCropping && cropperImage && (
          <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-3xl w-full max-w-4xl relative">
              <Button
                type="text"
                icon={<CloseOutlined className="text-4xl" />}
                onClick={() => setIsCropping(false)}
                className="absolute top-4 right-4 z-10 text-gray-600 hover:text-red-600"
              />

              <div className="p-8">
                <h3 className="text-3xl font-bold text-center mb-6 text-purple-600">
                  Cắt ảnh theo tỉ lệ {aspectRatio}
                </h3>

                <div className="relative h-96 bg-gray-900 rounded-2xl overflow-hidden">
                  <Cropper
                    image={cropperImage}
                    crop={crop}
                    zoom={zoom}
                    aspect={ratioMap[aspectRatio]}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={onCropComplete}
                    cropShape="rect"
                    showGrid={true}
                    style={{
                      containerStyle: { borderRadius: "16px" },
                      mediaStyle: { borderRadius: "16px" },
                    }}
                  />
                </div>

                <div className="mt-6 flex justify-center gap-6">
                  <Button
                    type="primary"
                    size="large"
                    onClick={createCroppedImage}
                    className="bg-green-600 hover:bg-green-700 h-14 px-12 text-xl font-bold rounded-full shadow-xl"
                  >
                    Hoàn tất cắt ảnh
                  </Button>

                  <Button
                    size="large"
                    onClick={() => setIsCropping(false)}
                    className="h-14 px-12 text-xl font-bold border-2 border-gray-600"
                  >
                    Hủy
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };
  const renderStep5 = () => (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">
        Ảnh minh họa cho video (Tùy chọn)
      </h2>

      <div className="text-center mb-6">
        <p className="text-gray-600 mb-2">
          Upload các ảnh minh họa sẽ được chia đều trong video
        </p>
        <p className="text-sm text-gray-500">
          Nếu không upload, video sẽ chỉ sử dụng thumbnail làm ảnh nền
        </p>
      </div>

      <Upload
        multiple
        listType="picture-card"
        fileList={contentImages.map((file, idx) => ({
          uid: idx,
          name: file.name,
          status: "done",
          url: URL.createObjectURL(file),
          originFileObj: file,
        }))}
        onChange={handleContentImagesChange}
        beforeUpload={() => false}
        onRemove={(file) => {
          setContentImages((prev) => prev.filter((_, i) => i !== file.uid));
        }}
        accept="image/*"
        className="upload-list-inline"
      >
        {contentImages.length < 20 && (
          <div>
            <PictureOutlined className="text-3xl mb-2" />
            <div>Upload</div>
          </div>
        )}
      </Upload>

      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700">
          <strong>Lưu ý:</strong> Bạn có thể upload tối đa 20 ảnh. Các ảnh sẽ
          được hiển thị lần lượt trong video.
        </p>
      </div>

      {contentImages.length > 0 && (
        <div className="mt-4 text-center">
          <p className="text-green-600 font-semibold">
            ✓ Đã chọn {contentImages.length} ảnh minh họa
          </p>
        </div>
      )}
    </div>
  );
  const renderStep6 = () => (
    <div className="max-w-3xl mx-auto">
      {!previewUrl && !isProcessing && status === "" ? (
        <div className="animate-fade-in">
          <h2 className="text-2xl font-bold mb-8 text-center">
            Chọn phương thức tạo video
          </h2>

          {/* CẢNH BÁO NẾU AUDIO QUÁ DÀI */}
          {isAudioTooLongForClient && (
            <div className="mb-6 p-4 bg-orange-50 border border-orange-300 rounded-lg flex items-start gap-3">
              <InfoCircleOutlined className="text-orange-600 text-xl mt-0.5" />
              <div>
                <p className="font-semibold text-orange-800">
                  Audio dài hơn {maxClientDuration / 60} phút (
                  {Math.round(audioDuration / 60)} phút)
                </p>
                <p className="text-sm text-orange-700">
                  Render trên trình duyệt có thể bị crash do giới hạn RAM/CPU.
                  <strong> Khuyến nghị dùng Server Render</strong> để đảm bảo
                  thành công 100%.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* CLIENT RENDER */}
            <div
              onClick={() =>
                !isAudioTooLongForClient && setRenderMode("client")
              }
              className={`cursor-pointer border-2 rounded-xl p-6 transition-all hover:shadow-xl relative overflow-hidden
              ${
                renderMode === "client"
                  ? "border-purple-500 bg-purple-50"
                  : isAudioTooLongForClient
                  ? "border-gray-300 opacity-60 cursor-not-allowed"
                  : "border-gray-200 hover:border-purple-300"
              }`}
            >
              {renderMode === "client" && (
                <div className="absolute top-0 right-0 bg-purple-500 text-white px-3 py-1 text-xs font-bold rounded-bl-lg">
                  ĐANG CHỌN
                </div>
              )}
              {isAudioTooLongForClient && (
                <div className="absolute inset-0 bg-gray-100 bg-opacity-80 flex items-center justify-center z-10">
                  <div className="text-center">
                    <div className="text-4xl mb-2">Không khả dụng</div>
                    <p className="text-sm text-gray-600">Audio quá dài</p>
                  </div>
                </div>
              )}
              <div className="text-center mb-4">
                <LaptopOutlined
                  className={`text-6xl mb-4 ${
                    renderMode === "client"
                      ? "text-purple-600"
                      : "text-gray-400"
                  }`}
                />
                <h3 className="text-xl font-bold text-gray-800">
                  Render Trình Duyệt
                </h3>
                <p className="text-purple-600 font-semibold text-sm">
                  (FFmpeg WASM)
                </p>
              </div>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>Siêu nhanh: Không cần chờ server</li>
                <li>Bảo mật: Dữ liệu không rời máy bạn</li>
                <li>Phù hợp video ngắn (&lt; 10 phút)</li>
                {isAudioTooLongForClient && (
                  <li className="text-red-600 font-semibold">
                    Không hỗ trợ video dài
                  </li>
                )}
              </ul>
            </div>

            {/* SERVER RENDER */}
            <div
              onClick={() => setRenderMode("server")}
              className={`cursor-pointer border-2 rounded-xl p-6 transition-all hover:shadow-xl
              ${
                renderMode === "server"
                  ? "border-blue-500 bg-blue-50 shadow-lg"
                  : "border-gray-200 hover:border-blue-300"
              }`}
            >
              {renderMode === "server" && (
                <div className="absolute top-0 right-0 bg-blue-500 text-white px-3 py-1 text-xs font-bold rounded-bl-lg">
                  KHUYÊN DÙNG
                </div>
              )}
              <div className="text-center mb-4">
                <CloudServerOutlined
                  className={`text-6xl mb-4 ${
                    renderMode === "server" ? "text-blue-600" : "text-gray-400"
                  }`}
                />
                <h3 className="text-xl font-bold text-gray-800">
                  Render Server
                </h3>
                <p className="text-blue-600 font-semibold text-sm">
                  (Ổn định nhất)
                </p>
              </div>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>Hỗ trợ video dài không giới hạn</li>
                <li>Có thể tắt máy sau khi upload</li>
                <li>Chất lượng đảm bảo 100%</li>
                {isAudioTooLongForClient && (
                  <li className="text-green-600 font-bold">
                    TỐI ƯU CHO VIDEO NÀY
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="text-center">
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handleSubmit}
              disabled={isAudioTooLongForClient && renderMode === "client"}
              className={`h-12 px-8 text-lg font-bold rounded-full shadow-lg hover:scale-105 transition-transform
              ${
                renderMode === "client"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isAudioTooLongForClient && renderMode === "client"
                ? "Không thể render client với video dài"
                : renderMode === "client"
                ? "Bắt đầu Render Trình Duyệt"
                : "Bắt đầu Render Server"}
            </Button>
          </div>
        </div>
      ) : !previewUrl ? (
        // ... phần đang render giữ nguyên ...
        <div className="text-center py-12">
          <Loader theme={theme} />
          <h3 className="text-xl font-semibold mb-4 mt-6">{status}</h3>
          {renderMode === "client" && (
            <p className="text-gray-500 mb-4 text-sm max-w-md mx-auto">
              <InfoCircleOutlined className="mr-1" />
              Đang sử dụng CPU trình duyệt.
            </p>
          )}
          <div className="max-w-md mx-auto">
            <Progress
              percent={progress}
              status="active"
              strokeColor={renderMode === "client" ? "#9333ea" : "#3b82f6"}
              strokeWidth={12}
            />
          </div>
        </div>
      ) : (
        <div>
          <div className="text-center">
            <div
              className="inline-block relative bg-black rounded-3xl overflow-hidden shadow-2xl border-8 border-purple-600 mx-auto"
              style={{
                aspectRatio:
                  aspectRatio === "9:16"
                    ? "9/16"
                    : aspectRatio === "1:1"
                    ? "1/1"
                    : "16/9",
                width: "90%",
                maxWidth: aspectRatio === "9:16" ? "250px" : "650px",
              }}
            >
              <video
                controls
                className="w-full h-full"
                preload="metadata"
                poster={thumbnailPreview || undefined}
              >
                <source src={previewUrl} type="video/mp4" />
                Trình duyệt không hỗ trợ video.
              </video>

              {/* Nhãn tỉ lệ */}
              <div className="absolute top-4 left-4 bg-black/80 text-white px-4 py-2 rounded-full text-sm font-bold">
                {aspectRatio}
              </div>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <Button
              type="primary"
              size="large"
              icon={<DownloadOutlined />}
              href={previewUrl}
              download={`video_tap_${episodeNumber || "01"}.mp4`}
              className="bg-red-600 hover:bg-red-700 h-12 px-8"
            >
              Tải video xuống
            </Button>
            <Button
              size="large"
              onClick={() => window.location.reload()}
              className="h-12 px-8"
            >
              Tạo video mới
            </Button>
          </div>
        </div>
      )}
    </div>
  );
  const back = () => {
    navigate(-1);
  };

  return (
    <div
      className={`min-h-screen bg-gray-50 py-8 px-4 theme-${theme}`}
      style={{ background: "var(--upload-bg-primary)" }}
    >
      <canvas ref={canvasRef} className="hidden" />

      <div className="max-w-7xl mx-auto">
        {renderStepIndicator()}

        <div
          className="bg-white rounded-lg shadow-lg p-8 mb-6"
          style={{ background: "var(--upload-bg-secondary)" }}
        >
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 4.5 && renderStep4_5()}
          {currentStep === 5 && renderStep5()}
          {currentStep === 6 && renderStep6()}
        </div>

        {currentStep < 6 && (
          <div className="flex justify-between items-center max-w-3xl mx-auto mt-8">
            {/* NÚT QUAY LẠI */}
            <Button
              size="large"
              onClick={() => {
                if (currentStep === 1) {
                  back(); // quay về trang trước
                } else if (currentStep === 4.5) {
                  setCurrentStep(4);
                  // Reset thumbnail khi quay lại chọn tỉ lệ khác
                  setImageFile(null);
                  setThumbnailPreview("");
                  setThumbnailRatioValid(false);
                } else {
                  setCurrentStep((prev) => Math.max(1, prev - 1));
                }
              }}
            >
              ← Quay lại
            </Button>

            {/* NÚT TIẾP TỤC */}
            {currentStep === 4 ? (
              <Button
                type="primary"
                size="large"
                onClick={() => setCurrentStep(4.5)}
                disabled={!aspectRatio}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Tiếp tục → Upload Thumbnail
              </Button>
            ) : currentStep === 4.5 ? (
              <Button
                type="primary"
                size="large"
                onClick={() => setCurrentStep(5)}
                disabled={!thumbnailRatioValid || !imageFile}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {thumbnailRatioValid && imageFile
                  ? "Tiếp tục → Ảnh minh họa (tùy chọn)"
                  : "Thumbnail chưa đúng tỉ lệ"}
              </Button>
            ) : currentStep === 5 ? (
              <Button
                type="primary"
                size="large"
                onClick={() => setCurrentStep(6)}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Tiếp tục → Chọn cách render
              </Button>
            ) : (
              <Button
                type="primary"
                size="large"
                onClick={() => setCurrentStep((prev) => prev + 1)}
                disabled={!canGoToNextStep()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Tiếp tục →
              </Button>
            )}
          </div>
        )}

        {currentStep < 6 && (
          <div className="grid grid-cols-4 gap-4 mt-8 max-w-4xl mx-auto">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800 mb-1">Loại</h4>
              <p className="text-sm text-purple-600">
                {contentType === "text"
                  ? "✓ Văn bản"
                  : contentType === "audio"
                  ? "✓ Audio"
                  : "⚪ Chưa chọn"}
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-1">Audio</h4>
              <p className="text-sm text-blue-600">
                {audioPreviewReady ? "✓ Đã sẵn sàng" : "⚪ Chưa có"}
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 mb-1">Thông tin</h4>
              <p className="text-sm text-green-600">
                {videoTitle && episodeNumber
                  ? `✓ Tập ${episodeNumber}`
                  : "⚪ Chưa nhập"}
              </p>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <h4 className="font-semibold text-orange-800 mb-1">Hình ảnh</h4>
              <p className="text-sm text-orange-600">
                {thumbnailPreview ? "✓ Thumbnail" : "⚪ Mặc định"} |
                {contentImages.length > 0
                  ? ` ${contentImages.length} ảnh`
                  : " 0 ảnh"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadForm;
