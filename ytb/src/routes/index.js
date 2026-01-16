import Home from "../pages/home/home";
import Content from "../pages/content/uploadForm";
import Test from "../pages/content/uploadForm";
import LayoutDefault from "../layout/layoutDefault";
import Login from "../pages/auth/login";
import Register from "../pages/auth/register";
import ListNovel from "../pages/listNovel/listNovel";
import TextPreprocessor from "../pages/analyzeText/index";
import ListText from "../pages/listText/index";
import Tts from "../pages/tts/index";
import UploadFrom from "../pages/content/uploadForm";
import PrivateRoute from "../utils/PrivateRoute";
import RecentProjects from "../pages/recentProjects/index.js";

export const routes = [  
    {
        element: <PrivateRoute><LayoutDefault/></PrivateRoute>,
        children: [
            {
                path: "/createVideo",
                element: <UploadFrom/>
            },
            {
                path: "/content",
                element: <Content/>
            },
            {
                path: "/test",
                element: <Test/>
            },
            {
                path: "/listNovel",
                element: <ListNovel/>
            },
            {
                path: "/textPreprocessor",
                element: <TextPreprocessor/>
            },
            {
                path: "/listText",
                element: <ListText/>
            },
            {
                path: "/tts",
                element: <Tts/>
            },
            {
                path: "recentProjects",
                element: <RecentProjects/>
            }

        ]
    },
    {
        path: "/login",
        element: <Login/>
    },
    {
        path: "/register",
        element: <Register/>
    }
            
           
        
]