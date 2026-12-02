import mongoose from "mongoose";
import { WORKSPACE_COLLECTION_NAME } from "./workspace.model.js";
import { USER_COLLECTION_NAME } from "./user.model.js";

const invitationSchema = new mongoose.Schema(
    {
        id_inviterUser: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME,
        },
        id_invitedUser: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME,
        },
        id_workspace: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: WORKSPACE_COLLECTION_NAME,
        },
        role: {
            type: String,
            enum: ["admin", "user"],
            default: "user",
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

const INVITATION_COLLECTION_NAME = "Invitation";
const invitationModel = mongoose.model(INVITATION_COLLECTION_NAME, invitationSchema);
export default invitationModel;
