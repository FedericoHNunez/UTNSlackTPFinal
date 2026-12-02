import { useEffect, useState } from "react";

// Alterna entre el panel lateral y la vista de conversación en pantallas móviles
export function useMobileLayer(activeId, sidebarLayerName = "sidebar") {
    const [mobileLayer, setMobileLayer] = useState(activeId ? "chat" : sidebarLayerName);

    useEffect(() => {
        setMobileLayer(activeId ? "chat" : sidebarLayerName);
    }, [activeId, sidebarLayerName]);

    const handleSidebarClick = (e) => {
        if (e.target.closest("a")) {
            setMobileLayer("chat");
        }
    };

    const showChatLayer = () => setMobileLayer("chat");
    const showSidebarLayer = () => setMobileLayer(sidebarLayerName);

    return {
        isSidebarActive: mobileLayer === sidebarLayerName,
        isChatActive: mobileLayer === "chat",
        handleSidebarClick,
        showChatLayer,
        showSidebarLayer,
    };
}

export default useMobileLayer;
