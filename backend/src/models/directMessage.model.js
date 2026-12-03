import mongoose from "mongoose";
import { USER_COLLECTION_NAME } from "./user.model.js";
import { WORKSPACE_COLLECTION_NAME } from "./workspace.model.js";

const directMessageSchema = new mongoose.Schema(
    {
        content: {
            type: String,
            required: true,
            trim: true,
        },
        id_receiver: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME,
        },
        id_sender: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME,
        },
        // Cada mensaje directo pertenece a un workspace: el historial queda aislado entre workspaces
        id_workspace: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: WORKSPACE_COLLECTION_NAME,
        },
        active: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Acelera las consultas de conversaciones e historial por workspace
directMessageSchema.index({ id_workspace: 1, createdAt: -1 });
directMessageSchema.index({ id_workspace: 1, id_sender: 1, id_receiver: 1 });

const DIRECTMESSAGE_COLLECTION_NAME = "DirectMessage";
const directMessageModel = mongoose.model(DIRECTMESSAGE_COLLECTION_NAME, directMessageSchema);
export default directMessageModel;
