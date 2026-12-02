import { useCallback, useContext, useEffect, useState } from "react";
import { Outlet, useParams } from "react-router";
import { MembersContext } from "./MembersContext";
import { UserContext } from "../UserContext/UserContext";
import { WorkspaceContext } from "../WorkspaceContext/WorkspaceContext";
import {
    useGetMembersList,
    useInviteMember,
    useLeaveWorkspace,
} from "../../hooks/fetch/useMembers";

export const MembersProvider = () => {
    const { workspace_id } = useParams();
    const { userToken } = useContext(UserContext);
    const { currentWorkspace_id, refreshWorkspaces } = useContext(WorkspaceContext);
    const [currentWorkspaceMembers, setCurrentWorkspaceMembers] = useState([]);

    const activeWorkspaceId = workspace_id || currentWorkspace_id;

    const { get_members_response, getMembersList } = useGetMembersList(
        activeWorkspaceId,
        userToken
    );

    const {
        invite_member_response,
        invite_member_loading,
        invite_member_error,
        inviteMember,
    } = useInviteMember();

    const {
        leave_workspace_response,
        leave_workspace_loading,
        leave_workspace_error,
        leaveWorkspace,
    } = useLeaveWorkspace();

    useEffect(() => {
        if (get_members_response?.data?.members) {
            setCurrentWorkspaceMembers(get_members_response.data.members);
        }
    }, [get_members_response]);

    useEffect(() => {
        if (leave_workspace_response?.ok) {
            refreshWorkspaces?.();
        }
    }, [leave_workspace_response, refreshWorkspaces]);

    const handleInviteMember = (email, role = "user", ws_id = activeWorkspaceId) => {
        inviteMember(ws_id, email, role, userToken);
    };

    const handleLeaveWorkspace = (ws_id = activeWorkspaceId) => {
        leaveWorkspace(ws_id, userToken);
    };

    const refreshMembers = useCallback(() => getMembersList(false), [getMembersList]);

    const values = {
        currentWorkspaceMembers,
        refreshMembers,
        invite_member_response,
        invite_member_loading,
        invite_member_error,
        handleInviteMember,
        leave_workspace_response,
        leave_workspace_loading,
        leave_workspace_error,
        handleLeaveWorkspace,
    };

    return (
        <MembersContext.Provider value={values}>
            <Outlet />
        </MembersContext.Provider>
    );
};
