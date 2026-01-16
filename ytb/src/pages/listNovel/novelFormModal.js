// import { useState, useEffect } from "react";
// import { Modal, Form, Input, Button, Upload, message } from "antd";
// import { UploadOutlined } from "@ant-design/icons";
// import './novelFormModal.scss';

// const { TextArea } = Input;

// const NovelModal = ({ 
//   open, 
//   onCancel, 
//   onSubmit, 
//   loading = false, 
//   mode = 'create', // 'create' or 'edit'
//   initialValues = null 
// }) => {
//   const [form] = Form.useForm();
//   const [fileList, setFileList] = useState([]);

//   // Reset form when modal opens/closes or mode changes
//   useEffect(() => {
//     if (open) {
//       if (mode === 'edit' && initialValues) {
//         // Set form values for edit mode
//         form.setFieldsValue({
//           title: initialValues.title,
//           name: initialValues.name,
//           description: initialValues.description,
//           thumbnail: initialValues.thumbnail
//         });
        
//         // Set existing thumbnail in fileList if it's a URL
//         if (initialValues.thumbnail && !initialValues.thumbnail.startsWith('http')) {
//           setFileList([]);
//         } else {
//           setFileList([
//             {
//               uid: "-1",
//               name: initialValues.title,
//               status: "done",
//               url: initialValues.thumbnail,
//             },
//           ]);
//         }
//       } else {
//         // Reset for create mode
//         form.resetFields();
//         setFileList([]);
//       }
//     }
//   }, [open, mode, initialValues, form]);

//   const handleCancel = () => {
//     form.resetFields();
//     setFileList([]);
//     onCancel();
//   };

//   const handleUpload = async (file) => {
//     const isImage = file.type.startsWith('image/');
//     if (!isImage) {
//       message.error('You can only upload image files!');
//       return false;
//     }
//     const isLt2M = file.size / 1024 / 1024 < 2;
//     if (!isLt2M) {
//       message.error('Image must be smaller than 2MB!');
//       return false;
//     }
//     return true;
//   };

//   const onFinish = async (values) => {
//   try {
//     const formData = new FormData();
//     formData.append('title', values.title);
//     formData.append('name', values.name);
//     formData.append('description', values.description || '');

//     if (fileList[0]?.originFileObj) {
//       // Có file mới
//       formData.append('thumbnail', fileList[0].originFileObj);
//     } else if (values.thumbnail) {
//       // Có URL trong input
//       formData.append('thumbnail', values.thumbnail);
//     } else if (initialValues?.thumbnail) {
//       // Fallback: giữ nguyên thumbnail cũ
//       formData.append('thumbnail', initialValues.thumbnail);
//     }

//     await onSubmit(formData);

//     form.resetFields();
//     setFileList([]);
//   } catch (error) {
//     throw error;
//   }
// };

//   const modalTitle = mode === 'create' ? 'Create New Novel' : 'Edit Novel';
//   const submitButtonText = mode === 'create' ? 'Create' : 'Update';

//   return (
//     <Modal
//       title={modalTitle}
//       open={open}
//       onCancel={handleCancel}
//       footer={null}
//       destroyOnClose={true}
//     >
//       <Form form={form} layout="vertical" onFinish={onFinish}>
//         <Form.Item
//           name="title"
//           label="Title"
//           rules={[{ required: true, message: "Please input the title!" }]}
//         >
//           <Input placeholder="Enter novel title" />
//         </Form.Item>

//         <Form.Item
//           name="name"
//           label="Name"
//           rules={[{ required: true, message: "Please input the name!" }]}
//         >
//           <Input placeholder="Enter name" />
//         </Form.Item>

//         <Form.Item name="description" label="Description">
//           <TextArea rows={4} placeholder="Enter novel description" />
//         </Form.Item>

//         <Form.Item 
//           label="Thumbnail"
//           name="thumbnail"
//           extra="Supports JPG, PNG. Max size: 2MB"
//         >
//           <Upload
//             listType="picture"
//             maxCount={1}
//             fileList={fileList}
//             beforeUpload={() => false}
//             onChange={({ fileList }) => setFileList(fileList)}
//             onRemove={() => setFileList([])}
//           >
//             <Button icon={<UploadOutlined />}>Select File</Button>
//           </Upload>
//           <Input 
//             placeholder="Or enter thumbnail URL" 
//             style={{ marginTop: 8 }}
//             disabled={fileList.length > 0}
//           />
//         </Form.Item>

//         <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
//           <Button style={{ marginRight: 8 }} onClick={handleCancel}>
//             Cancel
//           </Button>
//           <Button 
//             type="primary" 
//             htmlType="submit"
//             loading={loading}
//           >
//             {submitButtonText}
//           </Button>
//         </Form.Item>
//       </Form>
//     </Modal>
//   );
// };

// export default NovelModal;
import { useState, useEffect } from "react";
import { Modal, Form, Input, Button, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { useTheme } from "../../utils/ThemeContext";
import "./novelFormModal.scss";

const { TextArea } = Input;

const NovelModal = ({ 
  open, 
  onCancel, 
  onSubmit, 
  loading = false, 
  mode = 'create',
  initialValues = null 
}) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const { theme } = useTheme();

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && initialValues) {
        form.setFieldsValue({
          title: initialValues.title,
          name: initialValues.name,
          description: initialValues.description,
          thumbnail: initialValues.thumbnail
        });
        
        if (initialValues.thumbnail && !initialValues.thumbnail.startsWith('http')) {
          setFileList([]);
        } else {
          setFileList([
            {
              uid: "-1",
              name: initialValues.title,
              status: "done",
              url: initialValues.thumbnail,
            },
          ]);
        }
      } else {
        form.resetFields();
        setFileList([]);
      }
    }
  }, [open, mode, initialValues, form]);

  const handleCancel = () => {
    form.resetFields();
    setFileList([]);
    onCancel();
  };

  const handleUpload = async (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Chỉ được upload file ảnh!');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('Ảnh phải nhỏ hơn 2MB!');
      return false;
    }
    return true;
  };

  const onFinish = async (values) => {
    try {
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('name', values.name);
      formData.append('description', values.description || '');

      if (fileList[0]?.originFileObj) {
        formData.append('thumbnail', fileList[0].originFileObj);
      } else if (values.thumbnail) {
        formData.append('thumbnail', values.thumbnail);
      } else if (initialValues?.thumbnail) {
        formData.append('thumbnail', initialValues.thumbnail);
      }

      await onSubmit(formData);

      form.resetFields();
      setFileList([]);
    } catch (error) {
      throw error;
    }
  };

  const modalTitle = mode === 'create' ? 'Tạo Novel Mới' : 'Chỉnh Sửa Novel';
  const submitButtonText = mode === 'create' ? 'Tạo mới' : 'Cập nhật';

  return (
    <Modal
      title={modalTitle}
      open={open}
      onCancel={handleCancel}
      footer={null}
      destroyOnClose={true}
      className={`novel-modal theme-${theme}`}
      width={600}
      centered
    >
      <Form 
        form={form} 
        layout="vertical" 
        onFinish={onFinish}
      >
        <Form.Item
          name="title"
          label="Tiêu đề"
          rules={[{ required: true, message: "Vui lòng nhập tiêu đề!" }]}
        >
          <Input 
            placeholder="Nhập tiêu đề novel" 
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="name"
          label="Tên tác giả"
        >
          <Input 
            placeholder="Nhập tên tác giả" 
            size="large"
          />
        </Form.Item>

        <Form.Item name="description" label="Mô tả">
          <TextArea 
            rows={4} 
            placeholder="Nhập mô tả novel..."
            showCount
            maxLength={500}
          />
        </Form.Item>

        <Form.Item 
          label="Ảnh bìa"
          extra="Hỗ trợ JPG, PNG. Kích thước tối đa: 2MB"
        >
          <Upload
            listType="picture"
            maxCount={1}
            fileList={fileList}
            beforeUpload={handleUpload}
            onChange={({ fileList }) => setFileList(fileList)}
            onRemove={() => setFileList([])}
          >
            <Button icon={<UploadOutlined />} size="large">
              Chọn file
            </Button>
          </Upload>
          <Input 
            placeholder="Hoặc nhập URL ảnh" 
            style={{ marginTop: 8 }}
            disabled={fileList.length > 0}
            size="large"
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: "right", marginTop: 24 }}>
          <Button 
            size="large"
            style={{ marginRight: 8 }} 
            onClick={handleCancel}
          >
            Hủy
          </Button>
          <Button 
            type="primary" 
            htmlType="submit"
            loading={loading}
            size="large"
          >
            {submitButtonText}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default NovelModal;