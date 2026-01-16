import { useState, useEffect } from "react";
import {
  getNovel,
  postNovel,
  updateNovel,
  deleteNovel,
} from "../../services/novelServices";
import getCookie from "../../component/GetCookie/index";
import { Row, Col, Card, Avatar, Button, message, Popconfirm } from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusSquareOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import NovelModal from "./novelFormModal";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../utils/ThemeContext";

import './listNovel.scss';

const { Meta } = Card;

const ListNovel = () => {
  const [novels, setNovels] = useState([]);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedNovel, setSelectedNovel] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { theme } = useTheme();
  const navigate = useNavigate();

  // Get token
  // useEffect(() => {
  //   const tokenUser = getCookie("tokenUser");
  //   setToken(tokenUser);
  // }, []);
  // Fetch novels
  const fetchNovels = async () => {
    try {
      setLoading(true);
      const response = await getNovel();
      setNovels(response);
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch novels");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNovels();
  }, []);

  // Modal handlers
  const showCreateModal = () => {
    setModalMode("create");
    setSelectedNovel(null);
    setIsModalOpen(true);
  };

  const showEditModal = (novel) => {
    setModalMode("edit");
    setSelectedNovel(novel);
    setIsModalOpen(true);
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    setSelectedNovel(null);
  };

  // Submit handlers
  const handleCreateNovel = async (formData) => {
    try {
      setSubmitting(true);
      await postNovel(formData);
      message.success("Novel created successfully!");
      setIsModalOpen(false);
      fetchNovels();
    } catch (error) {
      message.error("Failed to create novel: " + error.message);
      throw error; // Re-throw to prevent modal from closing
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditNovel = async (formData) => {
    try {
      setSubmitting(true);
      await updateNovel(formData, selectedNovel._id);
      message.success("Novel updated successfully!");
      setIsModalOpen(false);
      fetchNovels();
    } catch (error) {
      message.error("Failed to update novel: " + error.message);
      throw error; // Re-throw to prevent modal from closing
    } finally {
      setSubmitting(false);
    }
  };

  const handleModalSubmit = async (formData) => {
    if (modalMode === "create") {
      await handleCreateNovel(formData);
    } else {
      console.log("here");
      await handleEditNovel(formData);
    }
  };

  const handleAdd = (novelId) => {
    navigate(`/content?novelId=${novelId}`);
  };
  const handleDelete = async (novelId) => {
    try {
      await deleteNovel(novelId);
       message.info('Clicked on Yes.');
      fetchNovels();
    } catch (error) {
      message.error("Failed to delete novel: " + error.message);
    }
  };

  return (
    <>
      <div style={{ padding: "24px" }} className={`theme-${theme}`}>
        <div style={{ marginBottom: "20px", textAlign: "right" }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={showCreateModal}
          >
            Create Novel
          </Button>
        </div>

        <Row gutter={[16, 16]}>
          {novels.map((novel) => (
            <Col xs={24} sm={12} md={8} lg={6} key={novel._id}>
              <Card
                loading={loading}
                hoverable
                style={{ width: "100%" }}
                cover={
                  <img
                    alt={novel.title}
                    src={
                      novel.thumbnail || "https://via.placeholder.com/300x400"
                    }
                    style={{ height: 100, objectFit: "cover" }}
                    crossOrigin="anonymous"
                  />
                }
                actions={[
                  <PlusSquareOutlined
                    key="add"
                    onClick={() => handleAdd(novel._id)}
                  />,
                  <EditOutlined
                    key="edit"
                    onClick={() => showEditModal(novel)}
                  />,
                  <Popconfirm
                    placement="topRight"
                    title={"Are you sure to delete?"}
                    onConfirm={() => handleDelete(novel._id)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <DeleteOutlined
                      key="delete"
                      
                    />
                  </Popconfirm>,
                ]}
              >
                <Meta
                  avatar={
                    <Avatar
                      src={
                        novel.authorAvatar ||
                        "https://joeschmoe.io/api/v1/random"
                      }
                    />
                  }
                  title={novel.title}
                  description={`${novel.chapter || "No description"}`}
                />
              </Card>
            </Col>
          ))}
        </Row>

        {/* Reusable Modal */}
        <NovelModal
          open={isModalOpen}
          onCancel={handleModalCancel}
          onSubmit={handleModalSubmit}
          loading={submitting}
          mode={modalMode}
          initialValues={selectedNovel}
        />
      </div>
    </>
  );
};

export default ListNovel;
