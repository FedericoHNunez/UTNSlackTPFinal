import { useCallback, useEffect, useRef, useState } from "react";

// Controla apertura/cierre de menús desplegables y cierra al hacer clic fuera
export function useDropdown(initialState = false, ignoreRef = null) {
    const [isOpen, setIsOpen] = useState(initialState);
    const dropdownRef = useRef(null);

    const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
    const close = useCallback(() => setIsOpen(false), []);
    const open = useCallback(() => setIsOpen(true), []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                !(ignoreRef?.current && ignoreRef.current.contains(event.target))
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [ignoreRef]);

    return {
        isOpen,
        toggle,
        close,
        open,
        dropdownRef,
    };
}

export default useDropdown;
