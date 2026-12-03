import directMessageRepository from "../repositories/directMessage.repository.js";
import userRepository from "../repositories/user.repository.js";
import memberRepository from "../repositories/member.repository.js";
import ServerError from "../helpers/error.helper.js";

class DirectMessageService {
    async createDirectMessage(id_sender, id_receiver, content, workspace_id) {
        if (!id_sender || !id_receiver || !content) {
            throw new ServerError("Los datos para enviar el mensaje directo están incompletos.", 400);
        }
        if (!workspace_id) {
            throw new ServerError("El identificador del espacio de trabajo es obligatorio.", 400);
        }

        const receiverUser = await userRepository.getById(id_receiver);
        if (!receiverUser) {
            throw new ServerError("No se encontró al usuario destinatario.", 404);
        }

        const senderUser = await userRepository.getById(id_sender);
        if (!senderUser) {
            throw new ServerError("Usuario no encontrado.", 404);
        }

        const receiverMembership = await memberRepository.getWorkspaceMembershipByUserId(
            id_receiver,
            workspace_id
        );
        if (!receiverMembership) {
            throw new ServerError(
                "El usuario destinatario no pertenece a este espacio de trabajo.",
                403
            );
        }

        return await directMessageRepository.create({
            content,
            id_sender,
            id_receiver,
            id_workspace: workspace_id,
        });
    }

    async getConversationsByUserId(id_user, workspace_id) {
        if (!id_user) {
            throw new ServerError("El identificador de usuario es obligatorio.", 400);
        }
        if (!workspace_id) {
            throw new ServerError("El identificador del espacio de trabajo es obligatorio.", 400);
        }

        const userExist = await userRepository.getById(id_user);
        if (!userExist) {
            throw new ServerError("Usuario no encontrado.", 404);
        }

        // Las conversaciones se limitan a los miembros del workspace actual
        const workspaceMemberIds =
            await memberRepository.getMemberUserIdsByWorkspaceId(workspace_id);

        return await directMessageRepository.getConversationsByUserId(
            id_user,
            workspace_id,
            workspaceMemberIds
        );
    }

    async editMessageContent(messageId, newMessageContent, user_id, workspace_id) {
        if (!messageId || !newMessageContent) {
            throw new ServerError("El identificador del mensaje y el nuevo contenido son obligatorios.", 400);
        }

        const messageFound = await directMessageRepository.getById(messageId);
        if (!messageFound || !this.belongsToWorkspace(messageFound, workspace_id)) {
            throw new ServerError("Mensaje no encontrado.", 404);
        }
        if (messageFound.active === false) {
            throw new ServerError("No se puede editar un mensaje eliminado.", 400);
        }
        if (user_id && messageFound.id_sender.toString() !== user_id.toString()) {
            throw new ServerError("No tienes permisos para editar este mensaje.", 403);
        }

        return await directMessageRepository.updateById(messageId, { content: newMessageContent });
    }

    async deleteDirectMessage(messageId, user_id, workspace_id) {
        if (!messageId) {
            throw new ServerError("El identificador del mensaje es obligatorio.", 400);
        }

        const messageFound = await directMessageRepository.getById(messageId);
        if (!messageFound || !this.belongsToWorkspace(messageFound, workspace_id)) {
            throw new ServerError("Mensaje no encontrado.", 404);
        }
        if (user_id && messageFound.id_sender.toString() !== user_id.toString()) {
            throw new ServerError("No tienes permisos para eliminar este mensaje.", 403);
        }
        if (messageFound.active === false) {
            throw new ServerError("El mensaje ya fue eliminado.", 400);
        }

        return await directMessageRepository.softDeleteById(messageId);
    }

    async getMessagesByReceiverId(sender_id, receiver_id, workspace_id) {
        if (!sender_id || !receiver_id) {
            throw new ServerError("Los identificadores de los usuarios son obligatorios.", 400);
        }
        if (!workspace_id) {
            throw new ServerError("El identificador del espacio de trabajo es obligatorio.", 400);
        }

        // El contacto debe pertenecer al workspace para exponer el historial
        const receiverMembership = await memberRepository.getWorkspaceMembershipByUserId(
            receiver_id,
            workspace_id
        );
        if (!receiverMembership) {
            throw new ServerError(
                "El usuario no pertenece a este espacio de trabajo.",
                403
            );
        }

        return await directMessageRepository.getMessagesByReceiverId(
            sender_id,
            receiver_id,
            workspace_id
        );
    }

    // Verifica que el mensaje pertenezca al workspace de la ruta
    belongsToWorkspace(message, workspace_id) {
        if (!message?.id_workspace || !workspace_id) return false;
        return message.id_workspace.toString() === workspace_id.toString();
    }
}

const directMessageService = new DirectMessageService();
export default directMessageService;
