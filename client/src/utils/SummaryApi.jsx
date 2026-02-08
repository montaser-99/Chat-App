export const dbUrl='http://localhost:5000'


export const SummaryApi={
    Register:{
        url:"/api/user/register",
        method:"post"
    },
      Login:{
        url:"/api/user/login",
        method:"post"
    },
    getAllUsers:{
        url:"/api/message/users",
        method:"get"
    },
       refreshToken:{
        url:"/api/user/refresh",
        method:"get"
    },

}