import mongoose from "mongoose";
import BaseRepository from "./base.repository.js";
import directMessageModel from "../models/directMessage.model.js";

class DirectMessageRepository extends BaseRepository {
    constructor() {
        super(directMessageModel);
    }

    // Agrupa mensajes directos por contacto y obtiene la vista previa más reciente.
    // Solo considera el workspace indicado y contactos que pertenecen a él.
    async getConversationsByUserId(id_user, workspace_id, workspaceMemberIds = []) {
        const userObjectId = new mongoose.Types.ObjectId(id_user);
        const workspaceObjectId = new mongoose.Types.ObjectId(workspace_id);
        const memberObjectIds = (workspaceMemberIds || []).map((memberId) =>
            memberId instanceof mongoose.Types.ObjectId
                ? memberId
                : new mongoose.Types.ObjectId(memberId)
        );

        return await this.model.aggregate([
            // Filtra mensajes del workspace y del usuario con contactos miembros
            {
                $match: {
                    id_workspace: workspaceObjectId,
                    $or: [
                        {
                            id_sender: userObjectId,
                            id_receiver: { $in: memberObjectIds },
                        },
                        {
                            id_receiver: userObjectId,
                            id_sender: { $in: memberObjectIds },
                        },
                    ],
                },
            },
            {
                $sort: { createdAt: -1 },
            },
            // Identifica al contacto contraparte de la conversación
            {
                $addFields: {
                    contactId: {
                        $cond: {
                            if: { $eq: ["$id_sender", userObjectId] },
                            then: "$id_receiver",
                            else: "$id_sender",
                        },
                    },
                },
            },
            // Conserva el último mensaje intercambiado con cada contacto
            {
                $group: {
                    _id: "$contactId",
                    lastMessage: {
                        $first: {
                            $cond: [
                                { $eq: ["$active", false] },
                                "Este mensaje fue eliminado.",
                                "$content",
                            ],
                        },
                    },
                    lastMessageAt: { $first: "$createdAt" },
                },
            },
            // Puebla los datos públicos del usuario contacto
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "contact",
                },
            },
            {
                $unwind: "$contact",
            },
            {
                $project: {
                    _id: 0,
                    contact: {
                        _id: "$contact._id",
                        userName: "$contact.userName",
                        email: "$contact.email",
                    },
                    lastMessage: 1,
                    lastMessageAt: 1,
                },
            },
            {
                $sort: { lastMessageAt: -1 },
            },
        ]);
    }

    async getMessagesByReceiverId(sender_id, receiver_id, workspace_id) {
        return await this.model
            .find({
                id_workspace: workspace_id,
                $or: [
                    { id_sender: sender_id, id_receiver: receiver_id },
                    { id_sender: receiver_id, id_receiver: sender_id },
                ],
            })
            .sort({ createdAt: 1 })
            .populate("id_receiver", "userName")
            .populate("id_sender", "userName");
    }

    // Baja lógica del mensaje directo conservando la traza en el chat
    async softDeleteById(message_id) {
        return await this.model.findByIdAndUpdate(
            message_id,
            {
                active: false,
                content: "Este mensaje fue eliminado.",
            },
            { returnDocument: "after" }
        );
    }

    async searchDirectMessagesInWorkspace(
        userId,
        workspaceMemberIds,
        workspace_id,
        regex,
        limit = 15
    ) {
        if (!Array.isArray(workspaceMemberIds) || workspaceMemberIds.length === 0) {
            return [];
        }

        return await this.model
            .find({
                id_workspace: workspace_id,
                active: { $ne: false },
                content: { $regex: regex },
                $or: [
                    { id_sender: userId, id_receiver: { $in: workspaceMemberIds } },
                    { id_receiver: userId, id_sender: { $in: workspaceMemberIds } },
                ],
            })
            .populate("id_sender", "userName email")
            .populate("id_receiver", "userName email")
            .sort({ createdAt: -1 })
            .limit(limit);
    }
}

const directMessageRepository = new DirectMessageRepository();
export default directMessageRepository;
