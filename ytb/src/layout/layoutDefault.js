// import { Outlet } from "react-router-dom";
// import { Col, Input, Row, Layout, Menu } from "antd";
// import "./layoutDefault.scss";
// import { useNavigate } from "react-router-dom";
// import deleteCookie from "../component/GetCookie/deleteCookie";
// import getCookie from "../component/GetCookie/index";
// import React, { useState, useEffect } from "react";
// import { LogoutOutlined, BulbOutlined, BulbFilled } from "@ant-design/icons";
// import axios from "axios";
// import logoDark from "../images/logo-dark.png";
// import logoLight from "../images/logo-light.png";
// import { useTheme } from "../utils/ThemeContext";

// import {
//   VideoCameraAddOutlined,
//   DiffOutlined,
//   FontSizeOutlined,
//   FontColorsOutlined,
//   SoundOutlined,
// } from "@ant-design/icons";
// const { Header, Sider, Content } = Layout;
// function LayoutDefault() {
//   const [token, setToken] = useState(null);
//   const navigate = useNavigate();
//   const [user, setUser] = useState(null);
//   const { theme, toggleTheme } = useTheme();

//   useEffect(() => {
//     const tokenUser = getCookie("tokenUser");
//     setToken(tokenUser);
//   }, []);

//   useEffect(() => {
//     const fetchUser = async () => {
//       if (!token) {
//         setUser(null);
//         return;
//       }

//       try {
//         const response = await axios.post("http://localhost:5000/api/user", {
//           tokenUser: token,
//         });
//         // response.data là object trả về từ API
//         if (response.data.code === 200) {
//           setUser(response.data.data); // chỉ lưu data user
//         } else {
//           setUser(null);
//         }
//       } catch (error) {
//         console.error("Lỗi khi lấy thông tin user:", error);
//         setUser(null);
//       }
//     };

//     fetchUser();
//   }, [token]);

//   const handleCategoryClick = (type) => {
//     navigate(`/${type}`);
//   };

//   const handleLogout = () => {
//     deleteCookie("tokenUser");
//     setToken(null);
//     navigate(`/login`);
//     setUser(null);
//   };
//   // if (user === null) {
//   //   return null; // Hoặc hiển thị một loader, hoặc một thông báo lỗi
//   // }

//   return (
//     <div className={`layout-default theme-${theme}`}>
//       <header>
//         <Row>
//           <Col span={4}>
//             <div className="logoheader" onClick={() => navigate("/")}>
//               <div className="logo-container">
//                 <img
//                   src={logoLight}
//                   alt="Logo Light"
//                   className={`logo-image logo-light ${
//                     theme === "light" ? "active" : ""
//                   }`}
//                 />
//                 <img
//                   src={logoDark}
//                   alt="Logo Dark"
//                   className={`logo-image logo-dark ${
//                     theme === "dark" ? "active" : ""
//                   }`}
//                 />
//               </div>
//             </div>
//           </Col>
//           <Col offset={12}></Col>
//           <Col span={8}>
//             <div className="header">
//               <div className="header__invite">
//                 {user && user.data && user.data.email
//                   ? user.data.email
//                   : "Lưu công việc của bạn. Miễn phí!"}
//               </div>

//               {token ? (
//                 <button className="header__logout" onClick={handleLogout}>
//                   <LogoutOutlined />
//                   <span>Đăng xuất</span>
//                 </button>
//               ) : (
//                 <>
//                   <button
//                     className="header__login"
//                     onClick={() => handleCategoryClick("login")}
//                   >
//                     Đăng nhập
//                   </button>
//                   <button
//                     className="header__register"
//                     onClick={() => handleCategoryClick("register")}
//                   >
//                     Đăng ký
//                   </button>
//                 </>
//               )}
//               {/* Theme Toggle Button */}
//               <button
//                 className="header__theme-toggle"
//                 onClick={toggleTheme}
//                 title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
//               >
//                 {theme === "light" ? <BulbOutlined /> : <BulbFilled />}
//               </button>
//             </div>
//           </Col>
//         </Row>
//       </header>
//       <main>
//         <Layout>
//           <Sider trigger={null} theme={theme === "light" ? "light" : "dark"}>
//             <div className="logo" />
//             <Menu
//               theme={theme === "light" ? "light" : "dark"}
//               mode="inline"
//               defaultSelectedKeys={["1"]}
//             >
//               <Menu.Item
//                 key="1"
//                 icon={<VideoCameraAddOutlined />}
//                 onClick={() => handleCategoryClick("createVideo")}
//               >
//                 Generate
//               </Menu.Item>
//               <Menu.Item
//                 key="2"
//                 icon={<DiffOutlined />}
//                 onClick={() => handleCategoryClick("listNovel")}
//               >
//                 Series
//               </Menu.Item>
//               <Menu.Item
//                 key="3"
//                 icon={<FontColorsOutlined />}
//                 onClick={() => handleCategoryClick("textPreprocessor")}
//               >
//                 Text Preprocessor
//               </Menu.Item>
//               <Menu.Item
//                 key="4"
//                 icon={<FontSizeOutlined />}
//                 onClick={() => handleCategoryClick("listText")}
//               >
//                 List Text
//               </Menu.Item>
//               <Menu.Item
//                 key="5"
//                 icon={<SoundOutlined />}
//                 onClick={() => handleCategoryClick("tts")}
//               >
//                 Text to Speech
//               </Menu.Item>
//             </Menu>
//           </Sider>
//           <Layout className="site-layout">
//             {/* <Header
//               className="site-layout-background"
//               style={{
//                 padding: 0,
//               }}
//             >
//               {React.createElement(
//                 collapsed ? MenuUnfoldOutlined : MenuFoldOutlined,
//                 {
//                   className: "trigger",
//                   onClick: () => setCollapsed(!collapsed),
//                 }
//               )}
//             </Header> */}
//             <Content
//               className="site-layout-background"
//               style={{
//                 margin: "24px 16px",
//                 padding: 24,
//                 minHeight: 280,
//               }}
//             >
//               <Outlet />
//             </Content>
//           </Layout>
//         </Layout>
//       </main>
//       {/* <footer>
//         <div className="categorywrap">
//           <a className="categoryitem">
//             <div
//             //onClick={() => handleCategoryClick("summarize")}
//             ></div>
//             Tóm tắt
//           </a>
//           <a className="categoryitem">
//             <div
//             //onClick={() => handleCategoryClick("translate")}
//             ></div>
//             Dịch
//           </a>
//           <a className="categoryitem">
//             <div
//             //onClick={() => handleCategoryClick("")}
//             ></div>
//             Ngữ pháp
//           </a>
//           <a className="categoryitem">
//             <div
//             // onClick={() => handleCategoryClick("image")}
//             ></div>
//             Hình ảnh
//           </a>
//         </div>
//       </footer> */}
//     </div>
//   );
// }
// export default LayoutDefault;
import { Outlet, useLocation } from "react-router-dom";
import { Col, Input, Row, Layout, Menu } from "antd";
import "./layoutDefault.scss";
import { useNavigate } from "react-router-dom";
import deleteCookie from "../component/GetCookie/deleteCookie";
import getCookie from "../component/GetCookie/index";
import React, { useState, useEffect } from "react";
import { 
  LogoutOutlined, 
  BulbOutlined, 
  BulbFilled
} from "@ant-design/icons";
import axios from "axios";
import logoDark from "../images/logo-dark.png";
import logoLight from "../images/logo-light.png";
import { useTheme } from "../utils/ThemeContext";

import {
  VideoCameraAddOutlined,
  DiffOutlined,
  FontSizeOutlined,
  FontColorsOutlined,
  SoundOutlined,
  HistoryOutlined
} from "@ant-design/icons";

const { Header, Sider, Content } = Layout;

function LayoutDefault() {
  const [token, setToken] = useState(null);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const menuKeyMap = {
  "/createVideo": "1",
  "/listNovel": "2",
  "/textPreprocessor": "3",
  "/listText": "4",
  "/tts": "5",
  "/recentProjects": "6",
};
  const selectedKey = menuKeyMap[location.pathname] || "1";
  useEffect(() => {
    const tokenUser = getCookie("tokenUser");
    setToken(tokenUser);
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        return;
      }

      try {
        const response = await axios.post("http://localhost:5000/api/user", {
          tokenUser: token,
        });
        console.log(response);
        if (response.data.code === 200) {
          setUser(response.data.data);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Lỗi khi lấy thông tin user:", error);
        setUser(null);
      }
    };

    fetchUser();
  }, [token]);

  const handleCategoryClick = (type) => {
    navigate(`/${type}`);
  };

  const handleLogout = () => {
    deleteCookie("tokenUser");
    setToken(null);
    navigate(`/login`);
    setUser(null);
  };

  return (
    <div className={`layout-default theme-${theme}`}>
      <header>
        <Row>
          <Col xs={8} sm={6} md={4}>
            <div className="logoheader" onClick={() => navigate("/")}>
              <div className="logo-container">
                <img
                  src={logoLight}
                  alt="Logo Light"
                  className={`logo-image logo-light ${
                    theme === "light" ? "active" : ""
                  }`}
                />
                <img
                  src={logoDark}
                  alt="Logo Dark"
                  className={`logo-image logo-dark ${
                    theme === "dark" ? "active" : ""
                  }`}
                />
              </div>
            </div>
          </Col>
          <Col xs={0} sm={2} md={12}></Col>
          <Col xs={16} sm={16} md={8}>
            <div className="header">
              <div className="header__invite">
                {user && user.email
                  ? user.email
                  : "Lưu công việc của bạn. Miễn phí!"}
              </div>

              {/* Theme Toggle Button */}
              <button
                className="header__theme-toggle"
                onClick={toggleTheme}
                title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              >
                {theme === "light" ? <BulbOutlined /> : <BulbFilled />}
              </button>

              {user ? (
                <>
                  <button
                    className="header__login"
                    onClick={() => handleCategoryClick("login")}
                  >
                    Đăng nhập
                  </button>
                  <button
                    className="header__register"
                    onClick={() => handleCategoryClick("register")}
                  >
                    Đăng ký
                  </button>
                </>
              ) : (
                <button className="header__logout" onClick={handleLogout}>
                  <LogoutOutlined />
                  <span>Đăng xuất</span>
                </button>
                
              )}
            </div>
          </Col>
        </Row>
      </header>
      
      <main>
        <Layout>
          <Sider trigger={null} theme={theme === "light" ? "light" : "dark"}>
            <div className="logo" />
            <Menu
              theme={theme === "light" ? "light" : "dark"}
              mode="inline"
              selectedKeys={[selectedKey]}
            >
              <Menu.Item
                key="1"
                icon={<VideoCameraAddOutlined />}
                onClick={() => handleCategoryClick("createVideo")}
              >
                Generate
              </Menu.Item>
              <Menu.Item
                key="2"
                icon={<DiffOutlined />}
                onClick={() => handleCategoryClick("listNovel")}
              >
                Series
              </Menu.Item>
              <Menu.Item
                key="3"
                icon={<FontColorsOutlined />}
                onClick={() => handleCategoryClick("textPreprocessor")}
              >
                Text Preprocessor
              </Menu.Item>
              <Menu.Item
                key="4"
                icon={<FontSizeOutlined />}
                onClick={() => handleCategoryClick("listText")}
              >
                List Text
              </Menu.Item>
              <Menu.Item
                key="5"
                icon={<SoundOutlined />}
                onClick={() => handleCategoryClick("tts")}
              >
                Text to Speech
              </Menu.Item>
              <Menu.Item
                key="6"
                icon={<HistoryOutlined />}
                onClick={() => handleCategoryClick("recentProjects")}
              >
                Recent Projects
              </Menu.Item>
            </Menu>
          </Sider>

          <Layout className="site-layout">
            <Content
              className="site-layout-background"
              style={{
                margin: "24px 16px",
                padding: 24,
                minHeight: 280,
              }}
            >
              <Outlet />
            </Content>
          </Layout>
        </Layout>
      </main>
    </div>
  );
}

export default LayoutDefault;