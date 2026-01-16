import { useState, useEffect } from "react";
import { getUserDocuments, deleteDocument } from "../../services/documentServices";
import ScrollList from "../../component/UI/scrollList";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../utils/ThemeContext";
import "./index.scss";
import { CloseOutlined } from "@ant-design/icons";

const ListText = () => {
  const [listText, setListText] = useState([]);
  const navigate = useNavigate();
  const { theme } = useTheme();
  

  
  useEffect(() => {
    const fetchData = async () => {
      const result = await getUserDocuments();
      setListText(result);
    };
    fetchData();
  }, []);
  
  
  const handleItemClick = (item) => {
    navigate(`/textPreprocessor`, {
      state: { gcsUrl: item.gcsUrl, fileName: item.fileName, documentId: item._id, name: item.name },
    });
  };
  
  // Hàm format thời gian
const formatDate = (dateInput) => {
  if (!dateInput && dateInput !== 0) return "";

  // Nếu truyền object Date sẵn
  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return "";
    const now = Date.now();
    const diffInSeconds = Math.floor((now - dateInput.getTime()) / 1000);
    return relativeFromSeconds(diffInSeconds, dateInput);
  }

  // Nếu numeric (timestamp) hoặc numeric string
  if (/^\d+$/.test(String(dateInput))) {
    let ts = Number(dateInput);
    // Nếu là timestamp giây (10 chữ số) -> nhân 1000
    if (String(dateInput).length === 10) ts = ts * 1000;
    const date = new Date(ts);
    if (isNaN(date.getTime())) return "";
    const diffInSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
    return relativeFromSeconds(diffInSeconds, date);
  }

  // Nếu chuỗi ngày ISO hoặc kiểu parse được
  const parsed = Date.parse(String(dateInput));
  if (!isNaN(parsed)) {
    const date = new Date(parsed);
    const diffInSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
    return relativeFromSeconds(diffInSeconds, date);
  }

  // fallback: trả nguyên input nếu ko parse được
  return String(dateInput);
};

// Hàm helper tách phần logic hiển thị theo seconds
const relativeFromSeconds = (diffInSeconds, date) => {
  // Nếu ở tương lai
  if (diffInSeconds < 0) {
    // Nếu chỉ vài giây trong tương lai
    if (diffInSeconds > -60) return "Sắp xong";
    // Nếu lâu hơn thì hiển thị ngày
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  if (diffInSeconds < 60) {
    return "Vừa xong";
  }
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} phút trước`;
  }
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} giờ trước`;
  }
  if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} ngày trước`;
  }

  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const handleDelete = async (documentId) => {
  if (window.confirm("Are you sure you want to delete this document?")) {
    try {
      await deleteDocument(documentId);
      setListText((prev) => prev.filter((item) => item._id !== documentId));
    } catch (error) {
      console.error("Delete error:", error);
    }
  }
};

  return (
    <div className={`theme-${theme}`}>
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
        <div className="w-full max-w-5xl">
          <div className="text-center mb-4">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Danh Sách Documents
            </h1>
          </div>
          
          <ScrollList itemHeight={180} containerHeight={600}>
            {listText.map((item, index) => (
              <div key={index} className="relative">
                <ScrollList.Item
                  title={item.fileName}
                  content={item.content}
                  name={item.name}
                  bgColor={theme === 'dark' ? "#0F0F0F" : "#ffffff"}
                  textColor={theme === 'dark' ? "text-slate-400" : "text-gray-700"}
                  onClick={() => handleItemClick(item)}
                />
                {item.createdAt && (
                  <div className="absolute bottom-3 right-8 text-xs text-slate-500 font-medium">
                    {formatDate(item.updatedAt || item.createdAt)}
                  </div>
                )}
                <button className="absolute top-5 right-8 text-xs text-slate-500 font-medium delete-btn" onClick={() => handleDelete(item._id)}><CloseOutlined /></button>
              </div>
            ))}
          </ScrollList>
        </div>
      </div>
    </div>
  );
};

export default ListText;