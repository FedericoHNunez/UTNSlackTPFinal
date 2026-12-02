import jwt from "jsonwebtoken";
import memberService from "../services/member.service.js";
import successResponse from "../helpers/response.helper.js";
import ENVIRONMENT from "../config/environment.config.js";

class MemberController {
    async getMembers(req, res) {
        const workspace_id = req.workspace_selected._id;
        const members = await memberService.getMembersByWorkspaceId(workspace_id);

        return successResponse(res, "Miembros obtenidos correctamente.", { members });
    }

    async deleteMember(req, res) {
        const member_selected = req.member_selected;
        const user_id = req.user.id;
        const requester_role = req.membership?.role;
        await memberService.deleteMemberById(member_selected, user_id, requester_role);

        return successResponse(res, "Miembro eliminado correctamente.", {});
    }

    async leaveWorkspace(req, res) {
        const membership = req.membership;
        await memberService.leaveWorkspace(membership);

        return successResponse(res, "Has salido del espacio de trabajo correctamente.", {});
    }

    async inviteMember(req, res) {
        const { email, role } = req.body;
        const senderUser = req.user.userName;
        const senderUserId = req.user.id;
        const workspace_id = req.workspace_selected._id;
        const workspace_name = req.workspace_selected.name;

        const invitation = await memberService.inviteMember(
            email,
            workspace_id,
            role,
            senderUser,
            senderUserId,
            workspace_name
        );

        return successResponse(res, "Invitación enviada correctamente.", { invitation });
    }

    async acceptInvite(req, res) {
        const { invitation_token } = req.params;
        const { invitation_id } = jwt.verify(invitation_token, ENVIRONMENT.TOKEN_JWT_KEY);
        const member = await memberService.acceptInvite(invitation_id);

        return successResponse(res, "Invitación aceptada correctamente.", { member });
    }
}

const memberController = new MemberController();
export default memberController;
