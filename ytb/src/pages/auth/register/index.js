import { Form, Input } from "antd";
import logo from "../../../images/logo-light.png";
import { NavLink } from "react-router-dom";
import "./index.scss";
import { useNavigate } from "react-router-dom";
import { CloseOutlined } from "@ant-design/icons";
import { register } from "../../../services/userServices";

function Register() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  
  const handleClose = () => {
    navigate("/");
  };
  
  // Lấy theme từ browser
  const getSystemTheme = () => {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
    return "light";
  };

  // Hoặc lấy từ localStorage
  const getUserTheme = () => {
    return localStorage.getItem("theme") || getSystemTheme();
  };
  
  const handleFinish = async (values) => {
    try {
      const theme = getUserTheme();
      values.theme = theme; // Thêm theme vào values gửi lên server
      const resUser = await register(values);

      if (resUser.code === 200) {
        navigate("/");
      } else {
        // Hiển thị lỗi không tìm thấy tài khoản
        form.setFields([
          {
            name: "email",
            errors: ["email đã tồn tại!"],
          },
        ]);
      }
    } catch (error) {
      console.log(error);
    }
  };
  
  return (
    <div className="register">
      <div className="register__close" onClick={handleClose}>
        <CloseOutlined />
      </div>
      <div className="register__logo">
        <h1>I</h1>
        <img src={logo} alt="Logo" />
        <h1>Audio</h1>
      </div>
      <div className="register__form">
        <Form form={form} onFinish={handleFinish}>
          <div className="register__title">
            <div>
              <h2>Tạo tài khoản</h2>
            </div>
            <div className="register__wwe23n">Or</div>
            <span
              className="login__google"
              onClick={() => {
                window.location.href = "http://localhost:5000/api/auth/google";
              }}
            >
              Đăng nhập bằng Google
            </span>
          </div>
          <div className="register__intro">
            <div className="register__ownhr0">Đăng ký với email</div>
            <div className="register__jons0d82">
              <span>Bạn đã có tài khoản?</span>
              <NavLink to="/login" className="register__spectrum-link">
                {" "}
                Đăng nhập
              </NavLink>
            </div>
          </div>
          <div className="login__input">
            <>
              <label>Email address</label>
              <Form.Item
                name="email"
                rules={[
                  { required: true, message: "Please enter your email!" },
                  { type: "email", message: "The input is not valid E-mail!" },
                ]}
              >
                <Input type="email" placeholder="Enter your email" />
              </Form.Item>
            </>

            <>
              <label>Password</label>
              <Form.Item
                name="password"
                rules={[
                  { required: true, message: "Please enter your password!" },
                ]}
              >
                <Input type="password" placeholder="Enter your password" />
              </Form.Item>
            </>

            <>
              <label>Confirm Password</label>
              <Form.Item
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  { required: true, message: "Please confirm your password!" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('The two passwords do not match!'));
                    },
                  }),
                ]}
              >
                <Input type="password" placeholder="Re-enter your password" />
              </Form.Item>
            </>
          </div>
          <button type="submit">Đăng ký</button>
        </Form>
      </div>
    </div>
  );
}

export default Register;