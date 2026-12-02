import { useCallback, useRef, useState } from "react";

// Gestiona el estado controlado de formularios y su reinicio
function useForm(initial_state) {
    const [formState, setFormState] = useState(initial_state);
    const initialStateRef = useRef(initial_state);

    const handleChangeInput = useCallback((event) => {
        const { name, value } = event.target;
        setFormState((prevState) => ({ ...prevState, [name]: value }));
    }, []);

    const resetForm = useCallback(() => {
        setFormState(initialStateRef.current);
    }, []);

    return {
        formState,
        handleChangeInput,
        resetForm,
    };
}

export default useForm;
