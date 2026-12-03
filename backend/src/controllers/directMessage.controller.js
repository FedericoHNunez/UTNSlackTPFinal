import directMessageService from "../services/directMessage.service.js";
import successResponse from "../helpers/response.helper.js";

class DirectMessageController {
    async createDirectMessage(req, res) {
        const id_sender = req.user.id;
        const id_receiver = req.params.user_id;
        const workspace_id = req.workspace_selected?._id;
        const { message } = req.body;
        const newDirectMessage = await directMessageService.createDirectMessage(
            id_sender,
            id_receiver,
            message,
            workspace_id
        );

        return successResponse(res, "Mensaje directo enviado correctamente.", { newDirectMessage });
    }

    async getConversationsByUserId(req, res) {
        const { id } = req.user;
        const workspace_id = req.workspace_selected?._id;
        const directConversations = await directMessageService.getConversationsByUserId(
            id,
            workspace_id
        );

        return successResponse(res, "Conversaciones obtenidas correctamente.", {
            directConversations,
        });
    }

    async editMessageContent(req, res) {
        const { message_id, content } = req.body;
        const user_id = req.user.id;
        const workspace_id = req.workspace_selected?._id;
        const editedMessage = await directMessageService.editMessageContent(
            message_id,
            content,
            user_id,
            workspace_id
        );

        return successResponse(res, "Mensaje editado correctamente.", { editedMessage });
    }

    async deleteDirectMessage(req, res) {
        const message_id = req.params.message_id || req.body?.message_id;
        const user_id = req.user.id;
        const workspace_id = req.workspace_selected?._id;
        const deletedMessage = await directMessageService.deleteDirectMessage(
            message_id,
            user_id,
            workspace_id
        );

        return successResponse(res, "Mensaje eliminado correctamente.", { deletedMessage });
    }

    async getMessagesByReceiverId(req, res) {
        const receiver_id = req.params.user_id;
        const sender_id = req.user.id;
        const workspace_id = req.workspace_selected?._id;
        const messages = await directMessageService.getMessagesByReceiverId(
            sender_id,
            receiver_id,
            workspace_id
        );

        return successResponse(res, "Mensajes obtenidos correctamente.", { messages });
    }
}

const directMessageController = new DirectMessageController();
export default directMessageController;
