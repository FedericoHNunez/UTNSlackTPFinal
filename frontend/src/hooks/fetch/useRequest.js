import { useCallback, useState } from "react";

// Gestiona el ciclo de vida de peticiones asíncronas (carga, respuesta y error)
function useRequest() {
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState(null);
    const [error, setError] = useState(null);
    const [errorCode, setErrorCode] = useState(null);

    const sendRequest = useCallback(async (requestFn, showLoading = true) => {
        try {
            if (showLoading) {
                setLoading(true);
                setResponse(null);
                setError(null);
                setErrorCode(null);
            }
            const result = await requestFn();
            setResponse(result);
            setError(null);
            setErrorCode(null);
        } catch (err) {
            setResponse(null);
            setError(err.message);
            setErrorCode(err.code || null);
        } finally {
            if (showLoading) {
                setLoading(false);
            }
        }
    }, []);

    return {
        loading,
        response,
        error,
        errorCode,
        sendRequest,
    };
}

export default useRequest;
