import { useContext, useEffect } from "react";
import { Navigate, Outlet } from "react-router";
import { UserContext } from "../Context/UserContext/UserContext";

// Protege rutas privadas exigiendo sesión activa y sincronizando datos del usuario
export const AuthMiddleware = () => {
    const { userToken, fetchUserData } = useContext(UserContext);

    useEffect(() => {
        if (userToken) {
            fetchUserData();
        }
    }, [userToken, fetchUserData]);

    if (!userToken) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};
