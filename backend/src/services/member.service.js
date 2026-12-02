import tokenHelper from "../helpers/authHelpers/token.helper.js";
import ServerError from "../helpers/error.helper.js";
import memberRepository from "../repositories/member.repository.js";
import userRepository from "../repositories/user.repository.js";
import invitationRepository from "../repositories/invitation.repository.js";
import emailFormater from "../helpers/emailHelpers/emailFormater.helper.js";
import mailer_transporter from "../config/mailer.config.js";

class MemberService {
    async createMember(id_user, id_workspace, role = "user") {
        return await memberRepository.create({ id_user, id_workspace, role });
    }

    async getMembersByWorkspaceId(workspace_id) {
        return await memberRepository.getMembersByWorkspaceId(workspace_id);
    }

    // Restringe eliminar al owner y evita que un admin elimine a otro admin
    async deleteMemberById(member_selected, user_id, requester_role) {
        if (member_selected.role === "owner") {
            throw new ServerError("No se puede eliminar al propietario del espacio de trabajo.", 403);
        }

        if (
            requester_role !== "owner" &&
            member_selected.role === "admin" &&
            String(user_id) !== String(member_selected.id_user)
        ) {
            throw new ServerError("No tienes permisos para eliminar a un administrador.", 403);
        }

        return await memberRepository.deleteById(member_selected._id);
    }

    async leaveWorkspace(membership) {
        if (!membership) {
            throw new ServerError("No se encontró la membresía en este espacio de trabajo.", 404);
        }
        if (membership.role === "owner") {
            throw new ServerError(
                "El propietario no puede salir del espacio de trabajo. Para hacerlo, debe eliminar el espacio de trabajo.",
                403
            );
        }
        return await memberRepository.deleteById(membership._id);
    }

    async inviteMember(emailInvitedUser, workspace_id, role, senderUser, senderUserId, workspace_name) {
        const invitedUser = await userRepository.getByEmail(emailInvitedUser);
        if (!invitedUser) {
            throw new ServerError("No se encontró un usuario registrado con ese correo electrónico.", 404);
        }

        const existingMembership = await memberRepository.getWorkspaceMembershipByUserId(
            invitedUser._id,
            workspace_id
        );
        if (existingMembership) {
            throw new ServerError("El usuario ya forma parte de este espacio de trabajo.", 400);
        }

        if (role === "owner") {
            throw new ServerError("No es posible asignar el rol de propietario en una invitación.", 400);
        }

        const invitation = await invitationRepository.create({
            id_inviterUser: senderUserId,
            id_invitedUser: invitedUser._id,
            id_workspace: workspace_id,
            role,
        });

        const token = tokenHelper.createVerifyEmailToken(
            {
                invitation_id: invitation._id,
                role,
            },
            "7d"
        );

        const invitationEmail = await emailFormater(
            invitedUser.userName,
            emailInvitedUser,
            token,
            `Unite a nuestro espacio de trabajo ${workspace_name}`,
            "invitationWorkspaceEmail",
            { workspace_name, role, workspace_id, senderUser }
        );

        await mailer_transporter.sendMail(invitationEmail);
        return invitation;
    }

    // Valida invitación de un solo uso, crea la membresía y desactiva la invitación
    async acceptInvite(invitation_id) {
        const invitationFound = await invitationRepository.getById(invitation_id);
        if (!invitationFound || !invitationFound.active) {
            throw new ServerError("La invitación no es válida, ha expirado o ya fue utilizada.", 404);
        }

        const invitedUser = await userRepository.getById(invitationFound.id_invitedUser);
        if (!invitedUser) {
            throw new ServerError("No se pudo procesar la invitación.", 404);
        }

        const existingMembership = await memberRepository.getWorkspaceMembershipByUserId(
            invitationFound.id_invitedUser,
            invitationFound.id_workspace
        );
        if (existingMembership) {
            throw new ServerError("Ya eres miembro de este espacio de trabajo.", 400);
        }

        const newMember = await memberRepository.create({
            id_user: invitationFound.id_invitedUser,
            id_workspace: invitationFound.id_workspace,
            role: invitationFound.role,
            active: true,
        });

        invitationFound.active = false;
        await invitationFound.save();

        return newMember;
    }
}

const memberService = new MemberService();
export default memberService;
