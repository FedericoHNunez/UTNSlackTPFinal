import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { MembersContext } from "../../Context/MembersContext/MembersContext.jsx";
import { Modal } from "./Modal.jsx";

export const LeaveWorkspaceModal = ({ isOpen = false, onClose, workspaceName }) => {
    const { workspace_id } = useParams();
    const navigate = useNavigate();
    const {
        leave_workspace_loading,
        leave_workspace_error,
        leave_workspace_response,
        handleLeaveWorkspace,
    } = useContext(MembersContext);

    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isButtonLocked, setIsButtonLocked] = useState(false);
    const submittingRef = useRef(false);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    const handleClose = useCallback(() => {
        submittingRef.current = false;
        setIsButtonLocked(false);
        setHasSubmitted(false);
        onCloseRef.current?.();
    }, []);

    useEffect(() => {
        if (!isOpen) {
            submittingRef.current = false;
            setIsButtonLocked(false);
            setHasSubmitted(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (hasSubmitted && leave_workspace_error && !leave_workspace_loading) {
            submittingRef.current = false;
            setIsButtonLocked(false);
        }
    }, [hasSubmitted, leave_workspace_error, leave_workspace_loading]);

    useEffect(() => {
        if (
            isOpen &&
            hasSubmitted &&
            leave_workspace_response?.ok &&
            !leave_workspace_loading &&
            !leave_workspace_error
        ) {
            const timer = setTimeout(() => {
                handleClose();
                navigate("/workspaces");
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [
        isOpen,
        hasSubmitted,
        leave_workspace_response,
        leave_workspace_loading,
        leave_workspace_error,
        handleClose,
        navigate,
    ]);

    const handleConfirmLeave = (e) => {
        e.preventDefault();
        if (submittingRef.current || isButtonLocked || leave_workspace_loading) return;
        submittingRef.current = true;
        setIsButtonLocked(true);
        setHasSubmitted(true);
        handleLeaveWorkspace(workspace_id);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Salir del espacio de trabajo"
        >
            <p className="modal-subtitle">
                ¿Estás seguro de que deseas salir del espacio de trabajo{" "}
                <strong>{workspaceName}</strong>? Perderás el acceso a sus
                canales y mensajes hasta que vuelvas a ser invitado.
            </p>

            <form
                className="login-form"
                method="POST"
                onSubmit={handleConfirmLeave}
            >
                {hasSubmitted && leave_workspace_error && !leave_workspace_loading && (
                    <div
                        className="login-alert login-alert-error"
                        role="status"
                        aria-live="polite"
                    >
                        {leave_workspace_error}
                    </div>
                )}

                {hasSubmitted &&
                    leave_workspace_response?.ok &&
                    !leave_workspace_loading &&
                    !leave_workspace_error && (
                        <div
                            className="login-alert login-alert-success"
                            role="status"
                            aria-live="polite"
                        >
                            {leave_workspace_response.message ||
                                "Has salido del espacio de trabajo correctamente."}
                        </div>
                    )}

                <div className="modal-actions">
                    <button
                        type="button"
                        className="modal-cancel-btn"
                        onClick={handleClose}
                        disabled={isButtonLocked || leave_workspace_loading}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className="login-submit-btn channel-header-delete-btn"
                        disabled={isButtonLocked || leave_workspace_loading}
                    >
                        {leave_workspace_loading ? "Saliendo..." : "Salir del espacio"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default LeaveWorkspaceModal;
