export const baseURL = "http://localhost:5000";

export const summeryApi = {
    //AUTH related
    register:{
        url:"/api/auth/register",
        method:"POST"
    },
    login:{
        url:"/api/auth/login",
        method:"POST"
    },
    refreshToken:{
        url:"/api/auth/refresh",
        method:"POST"
    },
    logout:{
        url:"/api/auth/logout",
        method:"POST"
    },
    forgotPassword:{
        url:"/api/auth/forgot-password", 
        method:"POST" 
    },
    resetPassword:{
        url:"/api/auth/reset-password", 
        method:"POST" 
    },

    //user related api's

    newOrder:{
        url:"/api/order",
        method:"POST"
    },
    getOrder:{
        url:"/api/order/:id",
        method:"GET"
    },
    userOrderHistory:{
        url:"/api/order",
        method:"GET"
    },
    orderPayment:{
        url:"/api/order/:id/payment",
        method:"POST"
    },

    // rider related api's
    getNewOrder:{
        url:"/api/courier/orders",
        method:"GET"
    },
    orderStatus:{
        url:"/api/courier/stats",
        method:"GET"
    },
    acceptDelivery:{
        url:"/api/courier/orders/:id/accept",
        method:"PATCH"
    },
    pickupDelivery:{
        url:"/api/courier/orders/:id/pickup",
        method:"PATCH"
    },
    deliveredOrder:{
        url:"/api/courier/orders/:id/deliver",
        method:"PATCH"
    },
    getAvailability:{ url:"/api/courier/availability", method:"GET" },
    setAvailability:{ url:"/api/courier/availability", method:"PATCH" },
    deliveryHistory:{ url:"/api/courier/history", method:"GET" },

    // admin role api's

    getOrders:{
        url:"/api/admin/orders",
        method:"GET"
    },
    quoteOrder:{
        url:"/api/admin/orders/:id/quote",
        method:"PATCH"
    },
    verifyPayment:{
        url:"/api/admin/orders/:id/payment",
        method:"PATCH"
    },
    assignOrder:{
        url:"/api/admin/orders/:id/assign",
        method:"PATCH"
    },
    registerNewRider:{
        url:"/api/admin/courier",
        method:"POST"
    },
    changeRiderStatus:{
        url:"/api/admin/bikers/:id/status",
        method:"PATCH"
    },
    adminAnalytics:{
        url:"/api/admin/analytics",
        method:"GET"
    },
    getPricing:{
        url:"/api/admin/pricing",
        method:"GET"
    },
    updatePricing:{
        url:"/api/admin/pricing",
        method:"PUT"
    },
    getOngoingOrders:{
        url:"/api/admin/orders/active",
        method:"GET"
    },
    getRiders:{ url:"/api/admin/bikers", method:"GET" },
    updateRider:{ url:"/api/admin/bikers/:id", method:"PATCH" },
    readAlerts: { url: "/api/notifications/read" },
    orderHistory: { url: "/api/admin/orders/history" },
    profile: { url: "/api/profile" },              // GET, PATCH
    profilePhoto: { url: "/api/profile/photo" },   // POST
    profileSessions: { url: "/api/profile/sessions" }, // GET, DELETE /:id

};

export default summeryApi;