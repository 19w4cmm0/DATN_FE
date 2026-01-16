import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Upload, Progress, Button, Input, message, Card, Select } from "antd";
import {
  PlayCircleOutlined,
  ArrowLeftOutlined,
  PictureOutlined,
  FileTextOutlined,
  EditOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  UploadOutlined,
  AudioOutlined,
  SoundOutlined,
  PauseCircleOutlined,
  DownloadOutlined,
  MergeCellsOutlined,
} from "@ant-design/icons";

const { TextArea } = Input;
const { Option } = Select;

const UploadForm = () => {
  // Step management
  const [currentStep, setCurrentStep] = useState(1);
  
  // Step 1: Choose audio or text
  const [contentType, setContentType] = useState(null);
  
  // Step 2a: If text - choose method and input
  const [textInputMethod, setTextInputMethod] = useState(null);
  const [text, setText] = useState("");
  const [storyFile, setStoryFile] = useState(null);
  
  // Step 2b: TTS Processing (updated to match tts.controller)
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('vi-VN-Chirp3-HD-Despina');
  const [rate, setRate] = useState('0.92');
  const [pitch, setPitch] = useState('-3st');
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
  
  // Step 3: Video info
  const [videoTitle, setVideoTitle] = useState("");
  const [episodeNumber, setEpisodeNumber] = useState("");
  const [description, setDescription] = useState("");
  
  // Step 4: Thumbnail
  const [imageFile, setImageFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  
  // Step 5: Content images
  const [contentImages, setContentImages] = useState([]);
  
  // Step 6: Final Processing
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [contentId, setContentId] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  
  const audioRefs = useRef([]);
  const pollingInterval = useRef(null);

  // Load available voices
  useEffect(() => {
    loadVoices();
  }, []);

  const loadVoices = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/tts/voices');
      if (response.data.success) {
        setVoices(response.data.voices);
      }
    } catch (error) {
      console.error('Error loading voices:', error);
      message.error('Không thể tải danh sách giọng đọc');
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
            const { completedSegments, totalSegments, segments: updatedSegments } = response.data;
            
            setTtsSegments(updatedSegments);
            setTtsProgress(Math.round((completedSegments / totalSegments) * 100));

            if (completedSegments === totalSegments) {
              clearInterval(pollingInterval.current);
              setIsGeneratingTTS(false);
              setTtsStatus('✅ Tất cả đoạn audio đã hoàn thành!');
              message.success('Tất cả đoạn audio đã hoàn thành!');
            }
          }
        } catch (error) {
          console.error('Error polling status:', error);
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
            status: 'pending',
          }))
        );
        
        const segmentCount = response.data.totalSegments;
        let statusMsg = '';
        if (segmentCount === 1) {
          statusMsg = 'Văn bản ngắn, đang tạo giọng đọc...';
        } else {
          statusMsg = `Đang xử lý ${segmentCount} đoạn văn bản...`;
        }
        
        setTtsStatus(statusMsg);
        message.success(statusMsg);
      }
    } catch (error) {
      console.error("TTS Error:", error);
      setTtsStatus(`❌ Lỗi: ${error.response?.data?.error || "Không thể tạo TTS"}`);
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
      '_blank'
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
        setTtsStatus('✅ Đã ghép tất cả các đoạn audio!');
        
        // Download merged audio as file
        const audioResponse = await fetch(
          `http://localhost:5000/api/tts/download/${ttsSessionId}`
        );
        const audioBlob = await audioResponse.blob();
        const audioFile = new File([audioBlob], "merged_audio.mp3", { type: "audio/mpeg" });
        
        setAudioFile(audioFile);
        setAudioUrl(URL.createObjectURL(audioBlob));
        setAudioPreviewReady(true);
        
        message.success('Đã ghép tất cả các đoạn audio!');
      }
    } catch (error) {
      console.error('Error merging:', error);
      setTtsStatus(`❌ Lỗi khi ghép audio: ${error.message}`);
      message.error('Có lỗi xảy ra khi ghép audio');
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownloadSingleSegment = async () => {
    if (ttsSegments.length === 1 && ttsSegments[0].status === 'completed') {
      try {
        const audioResponse = await fetch(
          `http://localhost:5000/api/tts/segment/${ttsSessionId}/0/download`
        );
        const audioBlob = await audioResponse.blob();
        const audioFile = new File([audioBlob], "audio.mp3", { type: "audio/mpeg" });
        
        setAudioFile(audioFile);
        setAudioUrl(URL.createObjectURL(audioBlob));
        setAudioPreviewReady(true);
        
        message.success('Audio đã sẵn sàng!');
      } catch (error) {
        console.error('Error downloading audio:', error);
        message.error('Có lỗi xảy ra khi tải audio');
      }
    }
  };

  // Auto-download when single segment completes
  useEffect(() => {
    if (ttsSegments.length === 1 && 
        ttsSegments[0].status === 'completed' && 
        !audioPreviewReady) {
      handleDownloadSingleSegment();
    }
  }, [ttsSegments]);

  // Poll for video processing status
  useEffect(() => {
    if (!contentId) return;
    const id = setInterval(async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/chapter/${contentId}`
        );
        const data = res.data;
        if (data.status === "ready_video" || data.status === "preview") {
          setPreviewUrl(`http://localhost:5000${data.previewUrl}`);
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
  }, [contentId]);

  const handleSubmit = async () => {
    setIsProcessing(true);
    setCurrentStep(6);
    setStatus("Đang xử lý...");
    setProgress(10);

    const formData = new FormData();
    if (storyFile) formData.append("file", storyFile);
    else if (text) formData.append("text", text);

    if (audioFile) formData.append("audio", audioFile);
    
    if (imageFile) {
      formData.append("image", imageFile);
    }
    
    contentImages.forEach((img, idx) => {
      formData.append("image", img, `content_${idx}.jpg`);
    });

    if (videoTitle) formData.append("videoTitle", videoTitle);
    if (episodeNumber) formData.append("episodeNumber", episodeNumber);
    if (description) formData.append("description", description);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/chapter/upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setStatus("Đã gửi xử lý. Vui lòng chờ render video...");
      setContentId(response.data.chapterId);
      setProgress(30);
    } catch (error) {
      setStatus(`Lỗi: ${error.response?.data?.error || "Unknown error"}`);
      setProgress(0);
      setIsProcessing(false);
      message.error("Có lỗi xảy ra khi tạo video");
    }
  };

  const handlePublish = async () => {
    setStatus("Đang đăng lên YouTube...");
    try {
      const response = await axios.post(
        `http://localhost:5000/api/content/publish/${contentId}`
      );
      setStatus(`Video đã được đăng: ${response.data.youtubeUrl}`);
      message.success("Video đã được đăng lên YouTube!");
    } catch (error) {
      setStatus(`Lỗi: ${error.response?.data?.error || "Unknown error"}`);
      message.error("Có lỗi xảy ra khi đăng video");
    }
  };

  const canGoToNextStep = () => {
    switch (currentStep) {
      case 1:
        return contentType !== null;
      case 2:
        if (contentType === 'audio') {
          return audioFile !== null && audioPreviewReady;
        } else {
          const hasTextInput = (textInputMethod === 'file' && storyFile) || (textInputMethod === 'paste' && text.trim());
          return hasTextInput && audioPreviewReady;
        }
      case 3:
        return videoTitle.trim() && episodeNumber.trim();
      case 4:
        return true;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const renderStepIndicator = () => {
    const steps = [
      { num: 1, label: "Chọn loại" },
      { num: 2, label: "Audio" },
      { num: 3, label: "Thông tin" },
      { num: 4, label: "Thumbnail" },
      { num: 5, label: "Ảnh minh họa" },
      { num: 6, label: "Tạo video" },
    ];

    return (
      <div className="flex items-center justify-center mb-8">
        {steps.map((step, index) => (
          <React.Fragment key={step.num}>
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  currentStep > step.num
                    ? "bg-green-500 text-white"
                    : currentStep === step.num
                    ? "bg-blue-500 text-white"
                    : "bg-gray-300 text-gray-600"
                }`}
              >
                {currentStep > step.num ? <CheckCircleOutlined /> : step.num}
              </div>
              <span className="text-xs mt-1 text-center">{step.label}</span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`h-1 w-16 mx-2 transition-all ${
                  currentStep > step.num ? "bg-green-500" : "bg-gray-300"
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderStep1 = () => (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Chọn loại nội dung đầu vào</h2>
      <div className="grid grid-cols-2 gap-6">
        <button
          onClick={() => {
            setContentType('text');
            setAudioPreviewReady(false);
          }}
          className={`p-8 border-2 rounded-lg transition-all hover:shadow-lg ${
            contentType === 'text'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-blue-300'
          }`}
        >
          <FileTextOutlined className="text-5xl mb-4 text-blue-500" />
          <h3 className="text-xl font-semibold mb-2">Văn bản</h3>
          <p className="text-gray-600">Nhập văn bản và tạo giọng đọc TTS</p>
        </button>
        
        <button
          onClick={() => {
            setContentType('audio');
            setAudioPreviewReady(false);
          }}
          className={`p-8 border-2 rounded-lg transition-all hover:shadow-lg ${
            contentType === 'audio'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-blue-300'
          }`}
        >
          <AudioOutlined className="text-5xl mb-4 text-purple-500" />
          <h3 className="text-xl font-semibold mb-2">Audio</h3>
          <p className="text-gray-600">Upload file audio có sẵn</p>
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => {
    if (contentType === 'text') {
      return (
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-center">Nhập văn bản và tạo giọng đọc</h2>
          
          {!textInputMethod && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 text-center">Chọn cách nhập văn bản:</h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setTextInputMethod('file')}
                  className="p-6 border-2 border-gray-300 rounded-lg hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <UploadOutlined className="text-4xl mb-2 text-blue-500" />
                  <p className="font-semibold">Upload File</p>
                </button>
                <button
                  onClick={() => setTextInputMethod('paste')}
                  className="p-6 border-2 border-gray-300 rounded-lg hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <EditOutlined className="text-4xl mb-2 text-blue-500" />
                  <p className="font-semibold">Paste Văn bản</p>
                </button>
              </div>
            </div>
          )}

          {textInputMethod === 'file' && (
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

          {textInputMethod === 'paste' && (
            <div className="mb-6">
              <TextArea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Nhập hoặc dán nội dung truyện vào đây..."
                rows={12}
                className="text-base"
                showCount
                maxLength={50000}
              />
            </div>
          )}

          {textInputMethod && ((textInputMethod === 'file' && storyFile) || (textInputMethod === 'paste' && text.trim())) && (
            <div>
              {!ttsSessionId && (
                <div className="space-y-4 mb-6 bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">Cài đặt giọng đọc:</h3>
                  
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
                  <LoadingOutlined className="text-5xl text-purple-500 mb-4" />
                  <h3 className="text-lg font-semibold mb-4">{ttsStatus}</h3>
                  <div className="max-w-md mx-auto">
                    <Progress percent={ttsProgress} status="active" strokeColor="#a855f7" />
                  </div>
                </div>
              )}

              {ttsSessionId && ttsSegments.length > 1 && (
                <div className="space-y-4 mb-6">
                  <h3 className="text-lg font-semibold mb-3">Chi tiết các đoạn ({ttsSegments.length} đoạn):</h3>
                  {ttsSegments.map((segment, index) => (
                    <Card
                      key={index}
                      className={`border ${
                        segment.status === 'completed'
                          ? 'bg-green-50 border-green-200'
                          : segment.status === 'processing'
                          ? 'bg-blue-50 border-blue-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <span className="font-semibold mr-2">
                              Đoạn {index + 1} ({segment.length || 0} ký tự):
                            </span>
                            {segment.status === 'completed' && (
                              <CheckCircleOutlined className="text-green-500 text-lg" />
                            )}
                            {segment.status === 'processing' && (
                              <LoadingOutlined className="text-blue-500 text-lg" />
                            )}
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {segment.text}
                          </p>
                        </div>

                        {segment.status === 'completed' && (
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
                              type={currentPlayingIndex === index ? 'primary' : 'default'}
                            >
                              {currentPlayingIndex === index ? 'Dừng' : 'Nghe'}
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
                  <div className="flex items-center justify-center mb-4">
                    <CheckCircleOutlined className="text-3xl text-green-500 mr-2" />
                    <h3 className="text-lg font-semibold text-green-700">
                      {ttsSegments.length === 1 ? 'Giọng đọc đã sẵn sàng!' : 'Audio đã được ghép và sẵn sàng!'}
                    </h3>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <p className="text-sm text-gray-600 mb-3 text-center">Nghe thử audio:</p>
                    <audio controls className="w-full">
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
          <h2 className="text-2xl font-bold mb-6 text-center">Upload file audio</h2>
          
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
                <p className="text-sm text-gray-500">Hỗ trợ: .mp3, .wav, .m4a, .ogg</p>
              </label>
            </div>
          </div>

          {audioPreviewReady && audioFile && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
              <div className="flex items-center justify-center mb-4">
                <CheckCircleOutlined className="text-3xl text-purple-500 mr-2" />
                <h3 className="text-lg font-semibold text-purple-700">Audio đã sẵn sàng!</h3>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>File:</strong> {audioFile.name}
                </p>
                <p className="text-sm text-gray-600 mb-3">
                  <strong>Kích thước:</strong> {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <p className="text-sm text-gray-600 mb-3 text-center font-semibold">Nghe thử audio:</p>
                <audio controls className="w-full">
                  <source src={audioUrl} type={audioFile.type} />
                </audio>
              </div>
              
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <label className="block text-sm font-semibold mb-2">
                  Nội dung văn bản (tùy chọn):
                </label>
                <TextArea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Nhập nội dung văn bản tương ứng với audio..."
                  rows={6}
                  className="text-base"
                  showCount
                  maxLength={5000}
                />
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
          <TextArea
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
          <TextArea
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

  const renderStep4 = () => (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Upload Thumbnail (Tùy chọn)</h2>
      
      <div className="text-center mb-6">
        <p className="text-gray-600">
          Upload ảnh thumbnail cho video của bạn
        </p>
      </div>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-all">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              setImageFile(file);
              setThumbnailPreview(URL.createObjectURL(file));
            }
          }}
          className="hidden"
          id="thumbnail-upload"
        />
        <label htmlFor="thumbnail-upload" className="cursor-pointer">
          <PictureOutlined className="text-6xl text-gray-400 mb-4" />
          <p className="text-lg mb-2">Click để chọn ảnh thumbnail</p>
          <p className="text-sm text-gray-500">Khuyến nghị: 1280x720px</p>
        </label>
      </div>

      {thumbnailPreview && (
        <div className="mt-6">
          <label className="block text-sm font-semibold mb-2 text-center">
            Xem trước thumbnail:
          </label>
          <div className="relative inline-block w-full">
            <img
              src={thumbnailPreview}
              alt="Thumbnail preview"
              className="w-full rounded-lg border-2 border-gray-300"
            />
          </div>
          <div className="text-center mt-4">
            <Button
              size="small"
              onClick={() => {
                setImageFile(null);
                setThumbnailPreview("");
              }}
            >
              Chọn ảnh khác
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  const renderStep5 = () => (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Ảnh minh họa cho video (Tùy chọn)</h2>
      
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
          status: 'done',
          url: URL.createObjectURL(file),
          originFileObj: file,
        }))}
        onChange={(info) => {
          const files = info.fileList.map(file => file.originFileObj || file);
          setContentImages(files.filter(Boolean));
        }}
        beforeUpload={() => false}
        onRemove={(file) => {
          setContentImages(prev => prev.filter((_, i) => i !== file.uid));
        }}
        accept="image/*"
      >
        {contentImages.length < 10 && (
          <div>
            <PictureOutlined className="text-3xl mb-2" />
            <div>Upload</div>
          </div>
        )}
      </Upload>

      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700">
          <strong>Lưu ý:</strong> Bạn có thể upload tối đa 10 ảnh. Các ảnh sẽ được hiển thị lần lượt trong video.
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
      <h2 className="text-2xl font-bold mb-6 text-center">
        {previewUrl ? "Video đã sẵn sàng!" : "Đang tạo video..."}
      </h2>

      {!previewUrl ? (
        <div className="text-center py-12">
          <LoadingOutlined className="text-7xl text-blue-500 mb-6" />
          <h3 className="text-xl font-semibold mb-4">{status}</h3>
          <div className="max-w-md mx-auto">
            <Progress percent={progress} status="active" strokeColor="#3b82f6" />
          </div>
          <div className="mt-8 space-y-2 text-gray-600">
            <p>⏳ Đang xử lý nội dung...</p>
            <p>🎵 Kết hợp audio...</p>
            <p>🖼️ Xử lý hình ảnh...</p>
            <p>🎬 Render video...</p>
          </div>
        </div>
      ) : (
        <div>
          <div className="bg-black rounded-lg overflow-hidden mb-6">
            <video
              width="100%"
              controls
              className="w-full"
            >
              <source src={previewUrl} type="video/mp4" />
            </video>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <p className="text-green-700 font-semibold text-center text-lg">
              ✅ {status}
            </p>
          </div>

          <div className="flex gap-4 justify-center">
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handlePublish}
              className="bg-red-600 hover:bg-red-700 border-red-600"
            >
              Đăng lên YouTube
            </Button>
            <Button
              size="large"
              onClick={() => {
                setCurrentStep(1);
                setContentType(null);
                setTextInputMethod(null);
                setText("");
                setStoryFile(null);
                setAudioFile(null);
                setAudioUrl("");
                setAudioPreviewReady(false);
                setTtsSessionId(null);
                setTtsSegments([]);
                setContentId("");
                setPreviewUrl("");
                setProgress(0);
                setStatus("");
                setVideoTitle("");
                setEpisodeNumber("");
                setDescription("");
                setImageFile(null);
                setThumbnailPreview("");
                setContentImages([]);
              }}
            >
              Tạo video mới
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Tạo video truyện</h1>
          <Button
            icon={<ArrowLeftOutlined />}
            size="large"
          >
            Quay lại
          </Button>
        </div>

        {/* Step Indicator */}
        {renderStepIndicator()}

        {/* Step Content */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderStep5()}
          {currentStep === 6 && renderStep6()}
        </div>

        {/* Navigation Buttons */}
        {currentStep < 6 && (
          <div className="flex justify-between items-center max-w-3xl mx-auto">
            <Button
              size="large"
              onClick={() => {
                if (currentStep === 2 && contentType === 'text') {
                  setTextInputMethod(null);
                  setAudioPreviewReady(false);
                  setTtsSessionId(null);
                  setTtsSegments([]);
                }
                setCurrentStep(prev => Math.max(1, prev - 1));
              }}
              disabled={currentStep === 1}
            >
              ← Quay lại
            </Button>

            {currentStep < 5 ? (
              <Button
                type="primary"
                size="large"
                onClick={() => setCurrentStep(prev => prev + 1)}
                disabled={!canGoToNextStep()}
                className="bg-blue-500 hover:bg-blue-600"
              >
                Tiếp tục →
              </Button>
            ) : (
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                onClick={handleSubmit}
                disabled={!canGoToNextStep() || isProcessing}
                className="bg-green-500 hover:bg-green-600"
                loading={isProcessing}
              >
                Tạo video
              </Button>
            )}
          </div>
        )}

        {/* Info Cards at bottom */}
        {currentStep < 6 && (
          <div className="grid grid-cols-4 gap-4 mt-8 max-w-4xl mx-auto">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800 mb-1">Loại</h4>
              <p className="text-sm text-purple-600">
                {contentType === 'text' ? '✓ Văn bản' : 
                 contentType === 'audio' ? '✓ Audio' : 
                 '⚪ Chưa chọn'}
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-1">Audio</h4>
              <p className="text-sm text-blue-600">
                {audioPreviewReady ? '✓ Đã sẵn sàng' : '⚪ Chưa có'}
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 mb-1">Thông tin</h4>
              <p className="text-sm text-green-600">
                {videoTitle && episodeNumber ? `✓ Tập ${episodeNumber}` : '⚪ Chưa nhập'}
              </p>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <h4 className="font-semibold text-orange-800 mb-1">Hình ảnh</h4>
              <p className="text-sm text-orange-600">
                {thumbnailPreview ? '✓ Thumbnail' : '⚪ Mặc định'} | 
                {contentImages.length > 0 ? ` ${contentImages.length} ảnh` : ' 0 ảnh'}
              </p>
            </div>
          </div>
        )}

        {/* Info footer - TTS explanation */}
        {currentStep === 2 && contentType === 'text' && (
          <div className="mt-8 text-center text-sm text-gray-500 space-y-1 max-w-3xl mx-auto">
            <p>
              💡 <strong>Văn bản ngắn (&lt;3000 ký tự):</strong> Không chia đoạn, xử lý toàn bộ
            </p>
            <p>
              📊 <strong>Văn bản trung bình (3k-9k):</strong> Chia 2-3 đoạn
            </p>
            <p>
              📚 <strong>Văn bản dài (&gt;9k):</strong> Chia nhiều đoạn, mỗi đoạn ~3000 ký tự
            </p>
            <p>🎵 Mỗi đoạn sẽ được xử lý độc lập và bạn có thể nghe thử ngay khi hoàn thành</p>
            <p className="text-yellow-600">⚠️ Google TTS giới hạn 5000 bytes/request (mỗi đoạn tối đa ~3000 ký tự)</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadForm;