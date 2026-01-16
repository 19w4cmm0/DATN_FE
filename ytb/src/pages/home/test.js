import "./TextProcessor.scss";
import { useRef, useState, useEffect } from "react";
import axios from "axios";
import {
  PlusOutlined,
  CloseOutlined,
  DeleteOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import { message, Select } from "antd";
import getCookie from "../../component/GetCookie/index";

const { Option } = Select;

// Danh sách ngôn ngữ hỗ trợ
const LANGUAGES = [
  { code: "English", name: "Tiếng Anh", flag: "🇺🇸" },
  { code: "Vietnamese", name: "Tiếng Việt", flag: "🇻🇳" },
  { code: "Chinese", name: "Tiếng Trung", flag: "🇨🇳" },
  { code: "Japanese", name: "Tiếng Nhật", flag: "🇯🇵" },
  { code: "Korean", name: "Tiếng Hàn", flag: "🇰🇷" },
  { code: "French", name: "Tiếng Pháp", flag: "🇫🇷" },
  { code: "German", name: "Tiếng Đức", flag: "🇩🇪" },
  { code: "Spanish", name: "Tiếng Tây Ban Nha", flag: "🇪🇸" },
  { code: "Portuguese", name: "Tiếng Bồ Đào Nha", flag: "🇵🇹" },
  { code: "Italian", name: "Tiếng Ý", flag: "🇮🇹" },
  { code: "Russian", name: "Tiếng Nga", flag: "🇷🇺" },
  { code: "Thai", name: "Tiếng Thái", flag: "🇹🇭" },
  { code: "Indonesian", name: "Tiếng Indonesia", flag: "🇮🇩" },
  { code: "Malay", name: "Tiếng Malaysia", flag: "🇲🇾" },
  { code: "Hindi", name: "Tiếng Hindi", flag: "🇮🇳" },
  { code: "Arabic", name: "Tiếng Ả Rập", flag: "🇸🇦" },
];

function TextProcessor(props) {
  const { title, apiget, apiType, apiSave, type, buttonLabel, targetLanguage } = props;
  const textareaRef = useRef(null);
  const [textAreas, setTextAreas] = useState([
    { id: Date.now(), text: "", result: null, status: "normal" },
  ]);
  const [user, setUser] = useState(null);
  const [grammar, setGrammar] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("English"); // Ngôn ngữ mặc định


  return (
    <div className="container">
      <div className="check">
        <div className="check__logo">
          <h1>{title}</h1>
        </div>
        <div className="check__introduce">
          Cải thiện văn bản của bạn với công cụ miễn phí tiên tiến này.
        </div>

        {textAreas.map((area) => (
          <div key={area.id} className="check__mainwork">
            <div className="check__left">
              <div className="check__top">
                <div className="check__input">
                  <textarea
                    ref={textareaRef}
                    className="check__textarea"
                    placeholder="Gõ hoặc dán văn bản của bạn vào đây"
                    value={area.text}
                   // onChange={(e) => handleTextChange(area.id, e.target.value)}
                  ></textarea>
                  {area.result && (
                    <div className="check__result">
                      <div className="check__result-header">
                        {type === "translate" && (
                          <span className="check__result-language">
                            Dịch sang {LANGUAGES.find(l => l.code === selectedLanguage)?.name}:
                          </span>
                        )}
                      </div>
                      <p className="check__result-text">{area.result}</p>
                    </div>
                  )}
                </div>
                <div className="check__delete"></div>
              </div>
              <div className="check__bottom">
                <div className="check__controls">
                  <button
                    className="check__button-one"
                    disabled={area.status === "load" || !area.text.trim()}
                  >
                    {area.status === "normal"
                      ? buttonLabel
                      : area.status === "success" && "Chấp nhận"}
                  </button>
                  
                  {/* Dismiss và Loading buttons ngay cạnh nút chính */}
                  {area.status === "success" && (
                    <button
                     // onClick={() => handleDismiss(area.id)}
                      className="check__dismiss-button"
                    >
                      Hủy
                    </button>
                  )}
                  {area.status === "load" && (
                    <span className="check__loading">Đang xử lý...</span>
                  )}
                  
                  {/* Language Selector - chỉ hiển thị cạnh nút dịch */}
                  {targetLanguage && type === "translate" && area.status === "normal" && (
                    <Select
                      value={selectedLanguage}
                      //onChange={handleLanguageChange}
                      className="check__language-select-inline"
                      style={{ width: 200 }}
                      placeholder="Chọn ngôn ngữ"
                      size="middle"
                    >
                      {LANGUAGES.map((lang) => (
                        <Option key={lang.code} value={lang.code}>
                          <span style={{ marginRight: 8 }}>{lang.flag}</span>
                          {lang.name}
                        </Option>
                      ))}
                    </Select>
                  )}
                </div>
              </div>
            </div>
            <div className="check__right">
              <div className="check__button-top">
                {area.text || area.result ? (
                  <div>
                    <button
                      className="check__button-delete button-right"
                      //onClick={() => handleDismiss(area.id)}
                      title="Xóa nội dung"
                    >
                      <DeleteOutlined />
                    </button>
                    <button
                      className="check__button-delete button-right"
                     // onClick={() => handleCopy(area.result || area.text)}
                      title="Sao chép"
                    >
                      <CopyOutlined />
                    </button>
                  </div>
                ) : (
                  <button
                    className="check__button-delete button-right"
                    
                    title="Xóa ô văn bản"
                  >
                    <CloseOutlined />
                  </button>
                )}
              </div>
              <div className="check__button-bottom">
                <button
                  className="check__button-add button-right"
                  //onClick={addMainwork}
                  title="Thêm ô văn bản mới"
                >
                  <PlusOutlined />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TextProcessor;