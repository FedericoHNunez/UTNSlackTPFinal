import { useCallback, useState } from "react";
import { useDropdown } from "../../hooks/useDropdown";
import { useWorkspaceNav } from "../../hooks/useWorkspaceNav";
import { DeactivateAccountModal } from "../modal/DeactivateAccountModal";
import { UserProfileDropdown } from "./UserProfileDropdown";
import "./UserProfileMenu.css";

export function UserProfileMenu({ position = "bottom-right", size = "md" }) {
    const { userData, userInitial, handleLogout } = useWorkspaceNav();
    const {
        isOpen: isProfileOpen,
        toggle: toggleProfile,
        close: closeProfile,
        dropdownRef: profileRef,
    } = useDropdown();
    const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);

    const onLogoutClick = useCallback(() => {
        handleLogout(closeProfile);
    }, [handleLogout, closeProfile]);

    const onOpenDeactivateModal = () => {
        closeProfile();
        setIsDeactivateModalOpen(true);
    };

    return (
        <>
            <div className="user-profile-menu" ref={profileRef}>
                <button
                    type="button"
                    className={`user-profile-menu-trigger user-profile-menu-trigger--avatar user-profile-menu-trigger--${size}`}
                    title={userData?.userName || "Mi perfil"}
                    aria-label="Menú de usuario"
                    aria-expanded={isProfileOpen}
                    onClick={toggleProfile}
                >
                    <span className={`user-profile-menu-avatar user-profile-menu-avatar--${size}`}>
                        <span>{userInitial}</span>
                    </span>
                </button>

                <UserProfileDropdown
                    isOpen={isProfileOpen}
                    position={position}
                    userData={userData}
                    userInitial={userInitial}
                    onLogout={onLogoutClick}
                    onDeactivate={onOpenDeactivateModal}
                />
            </div>

            <DeactivateAccountModal
                isOpen={isDeactivateModalOpen}
                onClose={() => setIsDeactivateModalOpen(false)}
                userName={userData?.userName}
                onDeactivated={onLogoutClick}
            />
        </>
    );
}

export default UserProfileMenu;
