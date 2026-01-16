import React, { useState, useEffect } from "react";
import { Play, Clock, Grid, List, X, Maximize2, Volume2, Trash2 } from "lucide-react";

const RecentProjectsPage = () => {
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchChapters();
  }, []);

  const fetchChapters = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/chapter/getChapterByUserId",
        {
          credentials: "include",
        }
      );

      if (!response.ok) throw new Error("Failed to fetch chapters");

      const data = await response.json();
      setChapters(Array.isArray(data) ? data : [data]);
    } catch (error) {
      console.error("Error fetching chapters:", error);
      setChapters([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      ready_video: "bg-green-500",
      ready_audio: "bg-blue-500",
      pending: "bg-yellow-500",
      waiting_tts: "bg-orange-500",
      error: "bg-red-500",
    };
    return colors[status] || "bg-gray-500";
  };

  const formatDate = (date) => {
    const now = new Date();
    const projectDate = new Date(date);

    // Tính số ngày chính xác (không bị lệch giờ)
    const oneDay = 1000 * 60 * 60 * 24;
    const diffDays = Math.floor((now - projectDate) / oneDay);

    if (diffDays === 0) return "hôm nay";
    if (diffDays === 1) return "hôm qua";
    if (diffDays < 7) return `${diffDays} ngày trước`;

    return projectDate.toLocaleDateString("vi-VN", {
      day: "numeric",
      month: "long",
    });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleVideoClick = (chapter) => {
    setSelectedVideo(chapter);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedVideo(null), 300);
  };

  const handleDelete = async (chapterId) => {
    setDeleting(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/chapter/${chapterId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) throw new Error("Failed to delete chapter");

      // Cập nhật danh sách sau khi xóa
      setChapters(chapters.filter((ch) => ch._id !== chapterId));
      setDeleteConfirm(null);
      setIsModalOpen(false);
      setSelectedVideo(null);
    } catch (error) {
      console.error("Error deleting chapter:", error);
      alert("Không thể xóa video. Vui lòng thử lại!");
    } finally {
      setDeleting(false);
    }
  };

  const confirmDelete = (chapter, e) => {
    e.stopPropagation();
    setDeleteConfirm(chapter);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dự án gần đây</h1>

          <div className="flex items-center gap-4">

            <div className="flex gap-2 border-l pl-4">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded ${
                  viewMode === "grid" ? "bg-gray-100" : "hover:bg-gray-50"
                }`}
              >
                <Grid size={20} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded ${
                  viewMode === "list" ? "bg-gray-100" : "hover:bg-gray-50"
                }`}
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Projects Grid/List */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {chapters.map((chapter) => (
              <div
                key={chapter._id}
                className="group cursor-pointer"
                onClick={() => handleVideoClick(chapter)}
              >
                {/* Thumbnail */}
                <div className="relative aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden mb-3">
                  {chapter.videoPath ? (
                    <video
                      src={chapter.videoPath}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                      <Play size={48} className="text-gray-400" />
                    </div>
                  )}

                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                    <Play
                      size={48}
                      className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    />
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={(e) => confirmDelete(chapter, e)}
                    className="absolute top-3 left-3 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600 z-10"
                    title="Xóa video"
                  >
                    <Trash2 size={16} />
                  </button>

                  {/* Status indicator */}
                  <div
                    className={`absolute top-3 right-3 w-2 h-2 rounded-full ${getStatusColor(
                      chapter.status
                    )}`}
                  ></div>
                </div>

                {/* Info */}
                <div className="space-y-1">
                  <h3 className="font-medium text-gray-900 truncate">
                    {chapter.title || chapter.videoTitle || chapter._id}
                  </h3>
                  <p className="text-sm text-gray-500 truncate">
                    {formatDate(chapter.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Tên</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Danh sách phát</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Thời lượng</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Loại</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Không gian</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Lần mở gần đây nhất</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600"></th>
                </tr>
              </thead>
              <tbody>
                {chapters.map((chapter) => (
                  <tr
                    key={chapter._id}
                    className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleVideoClick(chapter)}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                          {chapter.videoPath ? (
                            <video
                              src={chapter.videoPath}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-200">
                              <Play size={16} className="text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-900 truncate">
                            {chapter.title || chapter.videoTitle || chapter._id}
                          </p>
                        </div>
                        
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {chapter.novelTitle}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatDuration(chapter.duration)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">Video</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {chapter.aspectRatio || 'F A205\' s space'}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatDate(chapter.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      <button
                          onClick={(e) => confirmDelete(chapter, e)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="Xóa video"
                        >
                          <Trash2 size={16} />
                        </button>
                    </td>
                    
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty state */}
        {chapters.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">Chưa có dự án nào</p>
            <button className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Tạo dự án mới
            </button>
          </div>
        )}
      </div>

      {/* Video Modal */}
      {isModalOpen && selectedVideo && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-6xl flex gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={closeModal}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
            >
              <X size={32} />
            </button>

            {/* Video Player */}
            <div className="flex-1 bg-gray-900 rounded-lg overflow-hidden">
              <video
                src={selectedVideo.videoPath}
                controls
                autoPlay
                className="w-full h-full"
                style={{ maxHeight: "80vh" }}
              />
            </div>

            {/* Video Info Sidebar */}
            <div className="w-96 bg-white rounded-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-bold">{selectedVideo.videoTitle}</h2>
                <span className="text-2xl">✨</span>
              </div>

              <div className="space-y-3 text-sm text-gray-600 mb-6">
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>{formatDuration(selectedVideo.duration)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span>📐</span>
                  <span>
                    Tỷ lệ khung hình góc: {selectedVideo.aspectRatio || "9:16"}
                  </span>
                </div>
              </div>

              <a
                href={selectedVideo.videoPath}
                download
                className="w-full block text-center bg-cyan-400 hover:bg-cyan-500 text-white font-medium py-3 rounded-lg transition-colors mb-3"
              >
                Tải video
              </a>

              <button
                onClick={() => confirmDelete(selectedVideo)}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 size={18} />
                Xóa video
              </button>

              {selectedVideo.description && (
                <div className="mt-4">
                  <h3 className="font-medium mb-2">Mô tả</h3>
                  <p className="text-gray-700">{selectedVideo.description}</p>
                </div>
              )}

              <div className="mt-4">
                <h3 className="font-medium mb-2">Ngày tạo</h3>
                <p className="text-gray-700">
                  {formatDate(selectedVideo.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            className="bg-white rounded-lg p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Xác nhận xóa</h3>
                <p className="text-sm text-gray-500">Hành động này không thể hoàn tác</p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">
              Bạn có chắc chắn muốn xóa video <strong>"{deleteConfirm.videoTitle || deleteConfirm.title || "này"}"</strong>? 
              Tất cả dữ liệu liên quan sẽ bị xóa vĩnh viễn.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm._id)}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Đang xóa...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    Xóa
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentProjectsPage;