import { useCallback, useEffect } from "react";
import useRequest from "./useRequest.js";
import {
    getMembersByWorkspace,
    inviteMemberToWorkspace,
    acceptWorkspaceInvite,
    leaveWorkspace as leaveWorkspaceService,
} from "../../services/MembersService.js";

export const useGetMembersList = (workspace_id, userToken) => {
    const { response, loading, error, sendRequest } = useRequest();

    const getMembersList = useCallback(
        (showLoading = true) => {
            if (workspace_id && userToken) {
                return sendRequest(
                    () => getMembersByWorkspace(workspace_id, userToken),
                    showLoading
                );
            }
            return Promise.resolve();
        },
        [workspace_id, userToken, sendRequest]
    );

    useEffect(() => {
        getMembersList();
    }, [getMembersList]);

    return {
        get_members_response: response,
        get_members_loading: loading,
        get_members_error: error,
        getMembersList,
    };
};

export const useInviteMember = () => {
    const { response, loading, error, sendRequest } = useRequest();

    const inviteMember = (workspace_id, email, role, userToken) => {
        sendRequest(() => inviteMemberToWorkspace(workspace_id, email, role, userToken));
    };

    return {
        invite_member_response: response,
        invite_member_loading: loading,
        invite_member_error: error,
        inviteMember,
    };
};

export const useLeaveWorkspace = () => {
    const { response, loading, error, sendRequest } = useRequest();

    const leaveWorkspace = (workspace_id, userToken) => {
        sendRequest(() => leaveWorkspaceService(workspace_id, userToken));
    };

    return {
        leave_workspace_response: response,
        leave_workspace_loading: loading,
        leave_workspace_error: error,
        leaveWorkspace,
    };
};

export const useAcceptWorkspaceInvite = (workspace_id, token) => {
    const { response, loading, error, sendRequest } = useRequest();

    useEffect(() => {
        if (workspace_id && token) {
            sendRequest(() => acceptWorkspaceInvite(workspace_id, token));
        }
    }, [workspace_id, token, sendRequest]);

    return {
        accept_invite_response: response,
        accept_invite_loading: loading,
        accept_invite_error: error,
    };
};
