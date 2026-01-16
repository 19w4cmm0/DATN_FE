import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Upload, Button, Input, Select, Progress, Card, message } from 'antd';
import {
  UploadOutlined,
  SoundOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  DownloadOutlined,
  LoadingOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  MergeCellsOutlined,
} from '@ant-design/icons';
import Loader from '../../component/UI/loader';
import { useTheme } from '../../utils/ThemeContext';

const { TextArea } = Input;
const { Option } = Select;

const TTSPage = () => {
  const [inputMethod, setInputMethod] = useState(null);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('vi-VN-Standard-A');
  const [rate, setRate] = useState('0.92');
  const [pitch, setPitch] = useState('-3st');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [segments, setSegments] = useState([]);
  const [textLength, setTextLength] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentPlayingIndex, setCurrentPlayingIndex] = useState(null);
  const [isMerging, setIsMerging] = useState(false);
  const [mergedReady, setMergedReady] = useState(false);

  const audioRefs = useRef([]);
  const pollingInterval = useRef(null);
  const { theme } = useTheme();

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

  useEffect(() => {
    if (sessionId && segments.length > 0) {
      pollingInterval.current = setInterval(async () => {
        try {
          const response = await axios.get(
            `http://localhost:5000/api/tts/status/${sessionId}`
          );
          
          if (response.data.success) {
            const { completedSegments, totalSegments, segments: updatedSegments } = response.data;
            
            setSegments(updatedSegments);
            setProgress(Math.round((completedSegments / totalSegments) * 100));

            if (completedSegments === totalSegments) {
              clearInterval(pollingInterval.current);
              setIsProcessing(false);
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
  }, [sessionId, segments.length]);

  const handleSubmit = async () => {
    if (!inputMethod) {
      message.warning('Vui lòng chọn phương thức nhập');
      return;
    }

    if (inputMethod === 'text' && !text.trim()) {
      message.warning('Vui lòng nhập văn bản');
      return;
    }

    if (inputMethod === 'file' && !file) {
      message.warning('Vui lòng chọn file');
      return;
    }

    setIsProcessing(true);

    const formData = new FormData();
    if (inputMethod === 'file') {
      formData.append('file', file);
    } else {
      formData.append('text', text);
    }
    formData.append('voice', selectedVoice);
    formData.append('rate', rate);
    formData.append('pitch', pitch);

    try {
      const response = await axios.post(
        'http://localhost:5000/api/tts/process',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );

      if (response.data.success) {
        setSessionId(response.data.sessionId);
        setTextLength(response.data.textLength);
        setEstimatedTime(response.data.estimatedTime);
        setSegments(
          response.data.segments.map((seg, idx) => ({
            ...seg,
            status: 'pending',
          }))
        );
        
        const segmentCount = response.data.totalSegments;
        let segmentMsg = '';
        if (segmentCount === 1) {
          segmentMsg = 'Văn bản ngắn, không cần chia đoạn';
        } else {
          segmentMsg = `Đang xử lý ${segmentCount} đoạn văn bản...`;
        }
        
        message.success(segmentMsg);
      }
    } catch (error) {
      console.error('Error submitting:', error);
      message.error('Có lỗi xảy ra khi xử lý văn bản');
      setIsProcessing(false);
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
      `http://localhost:5000/api/tts/segment/${sessionId}/${index}/download`,
      '_blank'
    );
  };

  const handleMergeAll = async () => {
    setIsMerging(true);
    try {
      const response = await axios.post(
        `http://localhost:5000/api/tts/merge/${sessionId}`
      );

      if (response.data.success) {
        setMergedReady(true);
        message.success('Đã ghép tất cả các đoạn audio!');
      }
    } catch (error) {
      console.error('Error merging:', error);
      message.error('Có lỗi xảy ra khi ghép audio');
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownloadMerged = () => {
    window.open(
      `http://localhost:5000/api/tts/download/${sessionId}`,
      '_blank'
    );
  };

  const handleReset = () => {
    setInputMethod(null);
    setText('');
    setFile(null);
    setSessionId(null);
    setSegments([]);
    setProgress(0);
    setIsProcessing(false);
    setMergedReady(false);
    setCurrentPlayingIndex(null);
  };

  if (sessionId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center">
              <SoundOutlined className="mr-3 text-blue-500" />
              Text to Speech
            </h1>
          </div>

          <div className="bg-white rounded-xl shadow-xl p-8">
            <div className="max-w-5xl mx-auto">
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-2 text-center">
                  {segments.length === 1 ? 'Đang tạo giọng đọc' : 'Đang xử lý văn bản'}
                </h2>
                
                <div className="grid grid-cols-3 gap-4 mb-4 max-w-2xl mx-auto">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                    <p className="text-sm text-gray-600">Tổng ký tự</p>
                    <p className="text-xl font-bold text-blue-600">{(textLength || 0).toLocaleString()}</p>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
                    <p className="text-sm text-gray-600">Số đoạn</p>
                    <p className="text-xl font-bold text-purple-600">{segments.length || 0}</p>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                    <p className="text-sm text-gray-600">Thời gian ước tính</p>
                    <p className="text-xl font-bold text-green-600">~{estimatedTime || 0}s</p>
                  </div>
                </div>
                
                <div className="max-w-md mx-auto">
                  <Progress
                    percent={progress}
                    status={progress === 100 ? 'success' : 'active'}
                    strokeColor="#3b82f6"
                  />
                </div>
                <p className="text-center text-gray-600 mt-2">
                  {segments.filter((s) => s.status === 'completed').length} / {segments.length} đoạn hoàn thành
                </p>
              </div>

              {segments.length > 1 ? (
                <div className="space-y-4 mb-6">
                  <h3 className="text-lg font-semibold mb-3">Chi tiết các đoạn:</h3>
                  {segments.map((segment, index) => (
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
                              Đoạn {index + 1}:
                            </span>
                            {segment.status === 'completed' && (
                              <CheckCircleOutlined className="text-green-500 text-lg" />
                            )}
                            {segment.status === 'processing' && (
                              <Loader theme={theme} />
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
                              src={`http://localhost:5000/api/tts/segment/${sessionId}/${index}/download`}
                              onEnded={() => setCurrentPlayingIndex(null)}
                            />
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                segments.length === 1 && (
                  <div className="mb-6">
                    {segments[0].status === 'processing' && (
                      <div className="text-center py-8 bg-blue-50 border border-blue-200 rounded-lg">
                        {/* <LoadingOutlined className="text-5xl text-blue-500 mb-4" /> */}
                        <Loader theme={theme} />
                        <p className="text-lg font-semibold text-blue-700">Đang tạo giọng đọc...</p>
                      </div>
                    )}
                    
                    {segments[0].status === 'completed' && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                        <div className="flex items-center justify-center mb-4">
                          <CheckCircleOutlined className="text-3xl text-green-500 mr-2" />
                          <h3 className="text-lg font-semibold text-green-700">Audio đã sẵn sàng!</h3>
                        </div>
                        <div className="max-w-md mx-auto  rounded-lg p-4 shadow-sm mb-4">
                          <audio
                            ref={(el) => (audioRefs.current[0] = el)}
                            controls
                            className="w-full"
                            src={`http://localhost:5000/api/tts/segment/${sessionId}/0/download`}
                          />
                        </div>
                        <div className="flex justify-center gap-4">
                          <Button
                            icon={<DownloadOutlined />}
                            onClick={() => handleDownloadSegment(0)}
                            size="large"
                            type="primary"
                            className="bg-blue-500 hover:bg-blue-600"
                          >
                            Tải xuống audio
                          </Button>
                          <Button size="large" onClick={handleReset}>
                            Tạo mới
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}

              {progress === 100 && segments.length > 1 && (
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold mb-4 text-center">
                    Tất cả đoạn đã hoàn thành!
                  </h3>
                  <div className="flex justify-center gap-4">
                    {!mergedReady ? (
                      <Button
                        type="primary"
                        size="large"
                        icon={<MergeCellsOutlined />}
                        onClick={handleMergeAll}
                        loading={isMerging}
                        className="bg-purple-500 hover:bg-purple-600"
                      >
                        Ghép {segments.length} đoạn thành 1 file
                      </Button>
                    ) : (
                      <Button
                        type="primary"
                        size="large"
                        icon={<DownloadOutlined />}
                        onClick={handleDownloadMerged}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        Tải xuống file đã ghép
                      </Button>
                    )}
                    <Button size="large" onClick={handleReset}>
                      Tạo mới
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center">
            <SoundOutlined className="mr-3 text-blue-500" />
            Text to Speech
          </h1>
          <p className="text-gray-600">
            Chuyển văn bản thành giọng nói tự nhiên với Google Cloud TTS
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-xl p-8">
          <div className="max-w-4xl mx-auto">
            {!inputMethod && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4 text-center">
                  Chọn cách nhập văn bản:
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <button
                    onClick={() => setInputMethod('text')}
                    className="p-8 border-2 border-gray-300 rounded-lg hover:border-blue-400 hover:shadow-lg transition-all"
                  >
                    <FileTextOutlined className="text-5xl mb-4 text-blue-500" />
                    <h4 className="text-xl font-semibold mb-2">Nhập văn bản</h4>
                    <p className="text-gray-600">Dán hoặc gõ văn bản trực tiếp</p>
                  </button>

                  <button
                    onClick={() => setInputMethod('file')}
                    className="p-8 border-2 border-gray-300 rounded-lg hover:border-blue-400 hover:shadow-lg transition-all"
                  >
                    <UploadOutlined className="text-5xl mb-4 text-blue-500" />
                    <h4 className="text-xl font-semibold mb-2">Upload File</h4>
                    <p className="text-gray-600">Tải lên file .txt</p>
                  </button>
                </div>
              </div>
            )}

            {inputMethod === 'text' && (
              <div className="mb-6">
                <TextArea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Nhập hoặc dán văn bản cần chuyển thành giọng nói..."
                  rows={12}
                  showCount
                  maxLength={50000}
                  className="text-base"
                />
              </div>
            )}

            {inputMethod === 'file' && (
              <div className="mb-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-400 transition-all">
                  <input
                    type="file"
                    accept=".txt"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <UploadOutlined className="text-6xl text-gray-400 mb-4" />
                    <p className="text-lg mb-2">Click để chọn file .txt</p>
                    <p className="text-sm text-gray-500">Kích thước tối đa: 10MB</p>
                  </label>
                  {file && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-green-700 font-semibold">✓ {file.name}</p>
                      <Button size="small" onClick={() => setFile(null)} className="mt-2">
                        Chọn file khác
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {inputMethod && (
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
                      0.8 (chậm), 1.0 (bình thường), 1.2 (nhanh)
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
                      -5st (thấp), 0st (bình thường), +5st (cao)
                    </p>
                  </div>
                </div>
              </div>
            )}

            {inputMethod && (
              <div className="text-center">
                <Button
                  type="primary"
                  size="large"
                  icon={<SoundOutlined />}
                  onClick={handleSubmit}
                  loading={isProcessing}
                  className="bg-blue-500 hover:bg-blue-600 px-8"
                >
                  Tạo giọng đọc
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TTSPage;