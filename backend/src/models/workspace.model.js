import mongoose from "mongoose";

const workspaceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            maxlength: 30,
            trim: true,
        },
        description: {
            type: String,
            maxlength: 200,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

export const WORKSPACE_COLLECTION_NAME = "Workspace";
const workspaceModel = mongoose.model(WORKSPACE_COLLECTION_NAME, workspaceSchema);
export default workspaceModel;
