import { createBrowserRouter } from "react-router-dom";
import App from "../App.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Home from "../pages/Home.jsx";

export const router=createBrowserRouter(
[

{
    path:'/',
    element:<App/>,
    children:
        [
            {
                path:"home",
                element:<Home/>
                
            },
               {
                path:"login",
                element:<Login/>
                
            },
               {
                path:"register",
                element:<Register/>
                
            },
          

        ]
    

}





]
)