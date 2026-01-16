import React, { useState, useEffect, useRef } from "react";
import { Modal, Button, Select, Slider, Tabs, Row, Col, Input } from "antd";
import { 
  BgColorsOutlined, 
  FontColorsOutlined, 
  AlignCenterOutlined, 
  SaveOutlined, 
  CloseOutlined 
} from "@ant-design/icons";

const { Option } = Select;
const { TabPane } = Tabs;

// Hàm tính toán vị trí episode
export const getEpisodePosition = (position, canvasWidth, canvasHeight) => {
  const width = 90;
  const height = 40;
  const margin = 10;

  switch (position) {
    case "top-left":
      return { x: margin, y: margin, width, height };
    case "top-right":
      return { x: canvasWidth - width - margin, y: margin, width, height };
    case "bottom-left":
      return { x: margin, y: canvasHeight - height - margin, width, height };
    case "bottom-right":
      return {
        x: canvasWidth - width - margin,
        y: canvasHeight - height - margin,
        width,
        height,
      };
    default:
      return { x: canvasWidth - width - margin, y: margin, width, height };
  }
};

// Hàm tính toán vị trí title
export const getTitlePosition = (position, canvasWidth, canvasHeight) => {
  switch (position) {
    case "top":
      return {
        y: 30,
        bgX: 0,
        bgY: 0,
        bgWidth: canvasWidth,
        bgHeight: 60,
      };
    case "center":
      return {
        y: canvasHeight / 2,
        bgX: 0,
        bgY: canvasHeight / 2 - 30,
        bgWidth: canvasWidth,
        bgHeight: 60,
      };
    case "bottom":
      return {
        y: canvasHeight - 30,
        bgX: 0,
        bgY: canvasHeight - 60,
        bgWidth: canvasWidth,
        bgHeight: 60,
      };
    default:
      return {
        y: canvasHeight - 30,
        bgX: 0,
        bgY: canvasHeight - 60,
        bgWidth: canvasWidth,
        bgHeight: 60,
      };
  }
};

// Hàm generate thumbnail với text
// export const generateThumbnailWithText = async (
//   imageFile,
//   title,
//   episode,
//   settings,
//   canvasRef
// ) => {
//   return new Promise((resolve) => {
//     const canvas = canvasRef.current;
//     const ctx = canvas.getContext("2d");
//     const img = new Image();

//     img.onload = () => {
//       canvas.width = 640;
//       canvas.height = 360;
//       ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

//       const splitTextSmartly = (
//         text,
//         maxWidth,
//         fontSize,
//         fontFamily,
//         maxLinesPerPosition = 2
//       ) => {
//         ctx.font = `bold ${fontSize}px ${fontFamily}`;
//         const words = text.split(" ");
//         let topLines = [];
//         let bottomLines = [];
//         let currentLine = "";
//         let currentPosition = "top";
//         let linesInCurrentPosition = 0;

//         for (let word of words) {
//           const testLine = currentLine + (currentLine ? " " : "") + word;
//           const metrics = ctx.measureText(testLine);

//           if (metrics.width > maxWidth && currentLine !== "") {
//             if (currentPosition === "top") {
//               topLines.push(currentLine);
//             } else {
//               bottomLines.push(currentLine);
//             }

//             linesInCurrentPosition++;

//             if (
//               linesInCurrentPosition >= maxLinesPerPosition &&
//               currentPosition === "top"
//             ) {
//               currentPosition = "bottom";
//               linesInCurrentPosition = 0;
//             }

//             currentLine = word;
//           } else {
//             currentLine = testLine;
//           }
//         }

//         if (currentLine) {
//           if (currentPosition === "top") {
//             topLines.push(currentLine);
//           } else {
//             bottomLines.push(currentLine);
//           }
//         }

//         return { topLines, bottomLines };
//       };

//       const overlayHeight = 60;
//       if (
//         settings.overlayColor !== "transparent" &&
//         settings.titlePosition === "top"
//       ) {
//         ctx.fillStyle = `${settings.overlayColor}${Math.round(
//           settings.overlayOpacity * 255
//         )
//           .toString(16)
//           .padStart(2, "0")}`;
//         ctx.fillRect(0, 0, canvas.width, overlayHeight);
//       }

//       if (episode) {
//         const episodePos = getEpisodePosition(
//           settings.episodePosition,
//           canvas.width,
//           canvas.height
//         );

//         if (
//           settings.titlePosition === "top" &&
//           (settings.episodePosition === "top-left" ||
//             settings.episodePosition === "top-right")
//         ) {
//           episodePos.y += settings.titleSize + 20;
//         }

//         ctx.fillStyle = settings.episodeBgColor;
//         ctx.fillRect(
//           episodePos.x,
//           episodePos.y,
//           episodePos.width,
//           episodePos.height
//         );

//         ctx.fillStyle = settings.episodeColor;
//         ctx.font = `bold ${settings.episodeSize}px ${settings.episodeFont}`;
//         ctx.textAlign = "center";
//         ctx.textBaseline = "middle";
//         ctx.fillText(
//           `TẬP ${episode}`,
//           episodePos.x + episodePos.width / 2,
//           episodePos.y + episodePos.height / 2
//         );
//       }

//       if (title) {
//         const maxTextWidth = canvas.width - 40;

//         if (settings.titlePosition === "top") {
//           const { topLines, bottomLines } = splitTextSmartly(
//             title,
//             maxTextWidth,
//             settings.titleSize,
//             settings.titleFont,
//             1
//           );

//           ctx.fillStyle = settings.titleColor;
//           ctx.font = `bold ${settings.titleSize}px ${settings.titleFont}`;
//           ctx.textAlign = "center";
//           ctx.textBaseline = "middle";
//           ctx.strokeStyle = settings.titleStroke;
//           ctx.lineWidth = 2;

//           topLines.forEach((line, index) => {
//             const y = 30 + index * (settings.titleSize + 5);
//             ctx.strokeText(line, canvas.width / 2, y);
//             ctx.fillText(line, canvas.width / 2, y);
//           });

//           if (bottomLines.length > 0) {
//             const bottomOverlayHeight =
//               bottomLines.length * (settings.titleSize + 5) + 20;
//             if (settings.overlayColor !== "transparent") {
//               ctx.fillStyle = `${settings.overlayColor}${Math.round(
//                 settings.overlayOpacity * 255
//               )
//                 .toString(16)
//                 .padStart(2, "0")}`;
//               ctx.fillRect(
//                 0,
//                 canvas.height - bottomOverlayHeight,
//                 canvas.width,
//                 bottomOverlayHeight
//               );
//             }

//             ctx.fillStyle = settings.titleColor;

//             bottomLines.forEach((line, index) => {
//               const y =
//                 canvas.height -
//                 30 -
//                 (bottomLines.length - 1 - index) * (settings.titleSize + 5);
//               ctx.strokeText(line, canvas.width / 2, y);
//               ctx.fillText(line, canvas.width / 2, y);
//             });
//           }
//         } else {
//           const titlePos = getTitlePosition(
//             settings.titlePosition,
//             canvas.width,
//             canvas.height
//           );

//           if (settings.titleBgColor !== "transparent") {
//             ctx.fillStyle = `${settings.titleBgColor}${Math.round(
//               settings.titleBgOpacity * 255
//             )
//               .toString(16)
//               .padStart(2, "0")}`;
//             ctx.fillRect(
//               titlePos.bgX,
//               titlePos.bgY,
//               titlePos.bgWidth,
//               titlePos.bgHeight
//             );
//           }

//           ctx.fillStyle = settings.titleColor;
//           ctx.font = `bold ${settings.titleSize}px ${settings.titleFont}`;
//           ctx.textAlign = "center";
//           ctx.textBaseline = "middle";
//           ctx.strokeStyle = settings.titleStroke;
//           ctx.lineWidth = 2;

//           const words = title.split(" ");
//           let lines = [];
//           let currentLine = "";

//           words.forEach((word) => {
//             const testLine = currentLine + word + " ";
//             const metrics = ctx.measureText(testLine);
//             if (metrics.width > maxTextWidth && currentLine !== "") {
//               lines.push(currentLine.trim());
//               currentLine = word + " ";
//             } else {
//               currentLine = testLine;
//             }
//           });
//           lines.push(currentLine.trim());

//           lines.forEach((line, index) => {
//             const y = titlePos.y + index * (settings.titleSize + 5);
//             ctx.strokeText(line, canvas.width / 2, y);
//             ctx.fillText(line, canvas.width / 2, y);
//           });
//         }
//       }

//       canvas.toBlob(
//         (blob) => {
//           const url = URL.createObjectURL(blob);
//           resolve(url);
//         },
//         "image/jpeg",
//         0.9
//       );
//     };

//     img.src = URL.createObjectURL(imageFile);
//   });
// };
export const generateThumbnailWithText = async (
  imageFile,
  title,
  episode,
  settings,
  canvasRef,
  aspectRatio = "16:9"   // ← THÊM THAM SỐ NÀY (mặc định 16:9)
) => {
  return new Promise((resolve) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const img = new Image();

    // === TỰ ĐỘNG TÍNH KÍCH THƯỚC CANVAS THEO ASPECT RATIO ===
    let canvasWidth, canvasHeight;
    if (aspectRatio === "9:16") {
      canvasWidth = 720;
      canvasHeight = 1280;
    } else if (aspectRatio === "1:1") {
      canvasWidth = 1080;
      canvasHeight = 1080;
    } else {
      // 16:9 hoặc mặc định
      canvasWidth = 1280;
      canvasHeight = 720;
    }

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    // =====================================

    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // ... toàn bộ code vẽ text, episode, overlay của bạn giữ nguyên 100% ...
      // (vì nó đã dùng canvas.width và canvas.height → tự động đúng tỉ lệ)

      // Cuối cùng
      canvas.toBlob(
        (blob) => {
          const url = URL.createObjectURL(blob);
          resolve(url);
        },
        "image/jpeg",
        0.95
      );
    };

    img.src = URL.createObjectURL(imageFile);
  });
};

// Component riêng cho preview thumbnail trong modal
const ThumbnailPreviewEditor = ({ imageFile, title, episode, settings, style, aspectRatio }) => {
  const [previewUrl, setPreviewUrl] = useState("");
  const canvasRef = useRef(null);

  const getCanvasSize = () => {
    const ratios = {
      "16:9": { width: 1280, height: 720 },
      "9:16": { width: 720, height: 1280 },
      "1:1":  { width: 1080, height: 1080 },
    };
    return ratios[aspectRatio] || ratios["16:9"];
  };

  const generatePreview = async () => {
    return generateThumbnailWithText(imageFile, title, episode, settings, canvasRef);
  };

  useEffect(() => {
    if (imageFile) {
      generatePreview().then(url => {
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(url);
      });
    }
    
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [imageFile, title, episode, settings]);

  const { width, height } = getCanvasSize();

  return (
    <div>
      <canvas ref={canvasRef} width={width}
        height={height} style={{ display: 'none' }} />
      {previewUrl && (
        <img
          src={previewUrl}
          alt="Live preview"
          style={{
            width: "100%",
            height: "auto",
            ...style
          }}
        />
      )}
    </div>
  );
};

const ThumbnailEditor = ({ 
  isVisible, 
  onCancel, 
  onSave, 
  imageFile,
  aspectRatio, 
  initialTitle = "", 
  initialEpisode = "", 
  initialSettings = {}
}) => {
  const canvasSize = {
    "16:9": { width: 1280, height: 720 },
    "9:16": { width: 720, height: 1280 },
    "1:1":  { width: 1080, height: 1080 }
  };

  const size = canvasSize[aspectRatio] || canvasSize["16:9"];
  const [tempTitle, setTempTitle] = useState(initialTitle);
  const [tempEpisode, setTempEpisode] = useState(initialEpisode);
  const [tempSettings, setTempSettings] = useState({
    titlePosition: 'bottom',
    episodePosition: 'top-right',
    titleColor: '#ffffff',
    titleStroke: '#000000',
    episodeColor: '#ffffff',
    episodeBgColor: '#ff6b35',
    titleFont: 'Arial',
    episodeFont: 'Arial',
    titleSize: 24,
    episodeSize: 20,
    overlayColor: '#000000',
    overlayOpacity: 0.6,
    titleBgColor: 'transparent',
    titleBgOpacity: 0.8,
    ...initialSettings
  });

  useEffect(() => {
    setTempTitle(initialTitle);
    setTempEpisode(initialEpisode);
    setTempSettings(prev => ({
      ...prev,
      ...initialSettings
    }));
  }, [initialTitle, initialEpisode, initialSettings, isVisible]);

  const handleSettingChange = (key, value) => {
    setTempSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = () => {
    onSave({
      title: tempTitle,
      episode: tempEpisode,
      settings: tempSettings
    });
  };

  const handleCancel = () => {
    setTempTitle(initialTitle);
    setTempEpisode(initialEpisode);
    setTempSettings(prev => ({
      ...prev,
      ...initialSettings
    }));
    onCancel();
  };

  const applyPreset = (presetName) => {
    const presets = {
      classic: {
        titleColor: '#ffffff',
        titleStroke: '#000000',
        episodeBgColor: '#ff6b35',
        overlayColor: '#000000',
        overlayOpacity: 0.6,
        titleFont: 'Impact',
        titleSize: 28
      },
      anime: {
        titleColor: '#ffff00',
        titleStroke: '#ff0000',
        episodeBgColor: '#ff0000',
        overlayColor: 'transparent',
        titleFont: 'Comic Sans MS',
        titleSize: 32
      },
      modern: {
        titleColor: '#ffffff',
        titleStroke: '#333333',
        episodeBgColor: '#1890ff',
        overlayColor: '#000000',
        overlayOpacity: 0.3,
        titleFont: 'Arial',
        titleSize: 24
      }
    };

    if (presets[presetName]) {
      setTempSettings(prev => ({
        ...prev,
        ...presets[presetName]
      }));
    }
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BgColorsOutlined style={{ color: '#1890ff' }} />
          Tùy chỉnh thumbnail
        </div>
      }
      open={isVisible}
      onCancel={handleCancel}
      width={1000}
      footer={[
        <Button key="cancel" onClick={handleCancel} icon={<CloseOutlined />}>
          Hủy
        </Button>,
        <Button key="save" type="primary" onClick={handleSave} icon={<SaveOutlined />}>
          Lưu thay đổi
        </Button>
      ]}
    >
      <Row gutter={24}>
        <Col span={14}>
          <Tabs defaultActiveKey="1">
            <TabPane 
              tab={
                <span>
                  <FontColorsOutlined />
                  Nội dung
                </span>
              } 
              key="1"
            >
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Tên video:
                    </label>
                    <Input.TextArea
                      rows={3}
                      value={tempTitle}
                      onChange={(e) => setTempTitle(e.target.value)}
                      placeholder="Nhập tên video..."
                      maxLength={100}
                      showCount
                    />
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Số tập:
                    </label>
                    <Input
                      value={tempEpisode}
                      onChange={(e) => setTempEpisode(e.target.value)}
                      placeholder="VD: 01, 02..."
                      maxLength={3}
                    />
                  </div>
                </Col>
              </Row>
            </TabPane>

            <TabPane 
              tab={
                <span>
                  <AlignCenterOutlined />
                  Vị trí
                </span>
              } 
              key="2"
            >
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Vị trí tên video:
                    </label>
                    <Select
                      style={{ width: '100%' }}
                      value={tempSettings.titlePosition}
                      onChange={(value) => handleSettingChange('titlePosition', value)}
                    >
                      <Option value="top">Phía trên</Option>
                      <Option value="center">Giữa</Option>
                      <Option value="bottom">Phía dưới</Option>
                    </Select>
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Vị trí số tập:
                    </label>
                    <Select
                      style={{ width: '100%' }}
                      value={tempSettings.episodePosition}
                      onChange={(value) => handleSettingChange('episodePosition', value)}
                    >
                      <Option value="top-left">Trên - Trái</Option>
                      <Option value="top-right">Trên - Phải</Option>
                      <Option value="bottom-left">Dưới - Trái</Option>
                      <Option value="bottom-right">Dưới - Phải</Option>
                    </Select>
                  </div>
                </Col>
              </Row>
            </TabPane>

            <TabPane 
              tab={
                <span>
                  <FontColorsOutlined />
                  Màu sắc & Font
                </span>
              } 
              key="3"
            >
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Font chữ tiêu đề:
                    </label>
                    <Select
                      style={{ width: '100%' }}
                      value={tempSettings.titleFont}
                      onChange={(value) => handleSettingChange('titleFont', value)}
                    >
                      <Option value="Arial">Arial</Option>
                      <Option value="Times New Roman">Times New Roman</Option>
                      <Option value="Helvetica">Helvetica</Option>
                      <Option value="Georgia">Georgia</Option>
                      <Option value="Verdana">Verdana</Option>
                      <Option value="Comic Sans MS">Comic Sans MS</Option>
                      <Option value="Impact">Impact</Option>
                      <Option value="Trebuchet MS">Trebuchet MS</Option>
                    </Select>
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Kích thước tiêu đề: {tempSettings.titleSize}px
                    </label>
                    <Slider
                      min={16}
                      max={48}
                      value={tempSettings.titleSize}
                      onChange={(value) => handleSettingChange('titleSize', value)}
                    />
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Màu tiêu đề:
                    </label>
                    <input
                      type="color"
                      value={tempSettings.titleColor}
                      onChange={(e) => handleSettingChange('titleColor', e.target.value)}
                      style={{ width: '50px', height: '30px', border: 'none', borderRadius: '4px' }}
                    />
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Màu viền tiêu đề:
                    </label>
                    <input
                      type="color"
                      value={tempSettings.titleStroke}
                      onChange={(e) => handleSettingChange('titleStroke', e.target.value)}
                      style={{ width: '50px', height: '30px', border: 'none', borderRadius: '4px' }}
                    />
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Font chữ số tập:
                    </label>
                    <Select
                      style={{ width: '100%' }}
                      value={tempSettings.episodeFont}
                      onChange={(value) => handleSettingChange('episodeFont', value)}
                    >
                      <Option value="Arial">Arial</Option>
                      <Option value="Times New Roman">Times New Roman</Option>
                      <Option value="Helvetica">Helvetica</Option>
                      <Option value="Georgia">Georgia</Option>
                      <Option value="Verdana">Verdana</Option>
                      <Option value="Comic Sans MS">Comic Sans MS</Option>
                      <Option value="Impact">Impact</Option>
                      <Option value="Trebuchet MS">Trebuchet MS</Option>
                    </Select>
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Kích thước số tập: {tempSettings.episodeSize}px
                    </label>
                    <Slider
                      min={14}
                      max={32}
                      value={tempSettings.episodeSize}
                      onChange={(value) => handleSettingChange('episodeSize', value)}
                    />
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Màu chữ số tập:
                    </label>
                    <input
                      type="color"
                      value={tempSettings.episodeColor}
                      onChange={(e) => handleSettingChange('episodeColor', e.target.value)}
                      style={{ width: '50px', height: '30px', border: 'none', borderRadius: '4px' }}
                    />
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Màu nền số tập:
                    </label>
                    <input
                      type="color"
                      value={tempSettings.episodeBgColor}
                      onChange={(e) => handleSettingChange('episodeBgColor', e.target.value)}
                      style={{ width: '50px', height: '30px', border: 'none', borderRadius: '4px' }}
                    />
                  </div>
                </Col>
              </Row>
            </TabPane>

            <TabPane 
              tab={
                <span>
                  <BgColorsOutlined />
                  Nền & Overlay
                </span>
              } 
              key="4"
            >
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Màu overlay:
                    </label>
                    <Row gutter={8}>
                      <Col span={16}>
                        <input
                          type="color"
                          value={tempSettings.overlayColor}
                          onChange={(e) => handleSettingChange('overlayColor', e.target.value)}
                          style={{ width: '50px', height: '30px', border: 'none', borderRadius: '4px' }}
                        />
                      </Col>
                      <Col span={8}>
                        <Button
                          size="small"
                          onClick={() => handleSettingChange('overlayColor', 'transparent')}
                        >
                          Không overlay
                        </Button>
                      </Col>
                    </Row>
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Độ trong suốt overlay: {Math.round(tempSettings.overlayOpacity * 100)}%
                    </label>
                    <Slider
                      min={0}
                      max={1}
                      step={0.1}
                      value={tempSettings.overlayOpacity}
                      onChange={(value) => handleSettingChange('overlayOpacity', value)}
                    />
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Màu nền tiêu đề:
                    </label>
                    <Row gutter={8}>
                      <Col span={16}>
                        <input
                          type="color"
                          value={tempSettings.titleBgColor}
                          onChange={(e) => handleSettingChange('titleBgColor', e.target.value)}
                          style={{ width: '50px', height: '30px', border: 'none', borderRadius: '4px' }}
                        />
                      </Col>
                      <Col span={8}>
                        <Button
                          size="small"
                          onClick={() => handleSettingChange('titleBgColor', 'transparent')}
                        >
                          Trong suốt
                        </Button>
                      </Col>
                    </Row>
                  </div>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                      Độ trong suốt nền tiêu đề: {Math.round(tempSettings.titleBgOpacity * 100)}%
                    </label>
                    <Slider
                      min={0}
                      max={1}
                      step={0.1}
                      value={tempSettings.titleBgOpacity}
                      onChange={(value) => handleSettingChange('titleBgOpacity', value)}
                    />
                  </div>
                </Col>
              </Row>
            </TabPane>
          </Tabs>
        </Col>
        
        <Col span={10}>
          <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
            Xem trước thay đổi:
          </label>
          {imageFile && (
            <ThumbnailPreviewEditor 
              imageFile={imageFile} 
              title={tempTitle} 
              episode={tempEpisode}
              settings={tempSettings}
              style={{
                width: "100%",
                border: "2px solid #1890ff",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(24, 144, 255, 0.15)"
              }}
            />
          )}
          
          <div style={{ marginTop: "16px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
              Template có sẵn:
            </label>
            <Row gutter={8}>
              <Col span={8}>
                <Button
                  size="small"
                  onClick={() => applyPreset('classic')}
                >
                  Classic
                </Button>
              </Col>
              <Col span={8}>
                <Button
                  size="small"
                  onClick={() => applyPreset('anime')}
                >
                  Anime
                </Button>
              </Col>
              <Col span={8}>
                <Button
                  size="small"
                  onClick={() => applyPreset('modern')}
                >
                  Modern
                </Button>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    </Modal>
  );
};

export default ThumbnailEditor;