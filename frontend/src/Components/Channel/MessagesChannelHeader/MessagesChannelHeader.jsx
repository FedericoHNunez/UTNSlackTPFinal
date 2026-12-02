import { useContext, useState } from "react";
import { useParams } from "react-router";
import { ChannelContext } from "../../../Context/ChannelContext/ChannelContext.jsx";
import { WorkspaceContext } from "../../../Context/WorkspaceContext/WorkspaceContext.jsx";
import { MessagesContext } from "../../../Context/MessagesContext/MessagesContext.jsx";
import { MembersContext } from "../../../Context/MembersContext/MembersContext.jsx";
import {
    DropdownMenu,
    DropdownItem,
    DropdownDivider
} from "../../Dropdown/DropdownMenu.jsx";
import { EditChannelModal } from "../../modal/EditChannelModal.jsx";
import { DeleteChannelModal } from "../../modal/DeleteChannelModal.jsx";
import { RefreshButton } from "../../Ui/RefreshButton/RefreshButton.jsx";
import { useDropdown } from "../../../hooks/useDropdown.js";
import { ROLE_LABELS } from "../../../constants/roleConstants.js";
import "../../Dropdown/WorkspaceSettingsDropdown.css";
import "./MessagesChannelHeader.css";

export const MessagesChannelHeader = () => {
    const { workspace_id, channel_id } = useParams();
    const { currentChannelList, refreshChannels } = useContext(ChannelContext);
    const { currentWorkspaceList } = useContext(WorkspaceContext);
    const { refreshMessages } = useContext(MessagesContext);
    const { refreshMembers } = useContext(MembersContext);

    const {
        isOpen: isMenuOpen,
        toggle: toggleMenu,
        close: closeMenu,
        dropdownRef: menuRef
    } = useDropdown();

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const currentChannel = currentChannelList?.find(
        (channel) => channel.channel_id === channel_id
    );

    const currentWorkspace = currentWorkspaceList?.find(
        (workspace) => workspace.workspace_id === workspace_id
    );

    const userRole = currentWorkspace?.workspace_role;
    const isOwner = userRole === "owner";
    const isAdmin = userRole === "admin";
    const canEditChannel = isOwner || isAdmin;

    const handleOpenEditModal = () => {
        closeMenu();
        setIsEditModalOpen(true);
    };

    const handleOpenDeleteModal = () => {
        closeMenu();
        setIsDeleteModalOpen(true);
    };

    const handleRefreshChannelView = () =>
        Promise.all([
            refreshMessages?.(),
            refreshChannels?.(),
            refreshMembers?.()
        ]);

    return (
        <header className="messages-channel-header">
            <div className="messages-channel-header-info">
                <h2 className="messages-channel-header-title">
                    <span className="messages-channel-header-hash" aria-hidden="true">
                        #
                    </span>
                    {currentChannel?.channel_name || "canal"}
                </h2>
                {currentChannel?.channel_description && (
                    <>
                        <span
                            className="messages-channel-header-divider"
                            aria-hidden="true"
                        />
                        <p
                            className="messages-channel-header-description"
                            title={currentChannel.channel_description}
                        >
                            {currentChannel.channel_description}
                        </p>
                    </>
                )}
            </div>

            <div className="messages-channel-header-actions">
                <RefreshButton
                    variant="light"
                    label="Actualizar"
                    onRefresh={handleRefreshChannelView}
                    title="Actualizar mensajes y canales"
                    ariaLabel="Actualizar mensajes y canales"
                />

                <div className="messages-channel-header-menu" ref={menuRef}>
                    <button
                        type="button"
                        className="messages-channel-header-menu-btn"
                        aria-label="Opciones del canal"
                        aria-expanded={isMenuOpen}
                        onClick={toggleMenu}
                    >
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="5" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="12" cy="19" r="2" />
                        </svg>
                    </button>

                    <DropdownMenu isOpen={isMenuOpen} position="bottom-right">
                        <div className="workspace-settings-dropdown-role">
                            <span className="workspace-settings-dropdown-role-label">
                                Privilegio:
                            </span>
                            <span
                                className={`workspace-settings-dropdown-role-badge workspace-settings-dropdown-role-badge--${
                                    userRole || "user"
                                }`}
                            >
                                {ROLE_LABELS[userRole] || userRole || "Miembro"}
                            </span>
                        </div>

                        {canEditChannel && (
                            <>
                                <DropdownDivider />
                                <DropdownItem onClick={handleOpenEditModal}>
                                    Editar canal
                                </DropdownItem>
                            </>
                        )}

                        {isOwner && (
                            <>
                                <DropdownDivider />
                                <DropdownItem
                                    variant="danger"
                                    onClick={handleOpenDeleteModal}
                                >
                                    Borrar canal
                                </DropdownItem>
                            </>
                        )}
                    </DropdownMenu>
                </div>
            </div>

            <EditChannelModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                currentChannel={currentChannel}
            />

            <DeleteChannelModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                channelName={currentChannel?.channel_name}
            />
        </header>
    );
};

export default MessagesChannelHeader;
