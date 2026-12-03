import BaseRepository from "./base.repository.js";
import memberModel from "../models/member.model.js";

class MemberRepository extends BaseRepository {
    constructor() {
        super(memberModel);
    }

    // Obtiene los workspaces del usuario junto con el total de miembros de cada uno
    async getWorkspacesByUserId(userId) {
        const members = await this.model
            .find({ id_user: userId })
            .select("id_workspace role updatedAt createdAt")
            .populate("id_workspace", "name description")
            .lean();

        const membersWithCount = await Promise.all(
            members.map(async (member) => {
                const membersCount = await this.model.countDocuments({
                    id_workspace: member.id_workspace._id,
                });
                return {
                    ...member,
                    membersCount,
                };
            })
        );

        return membersWithCount;
    }

    async getWorkspaceMembershipByUserId(user_id, id_workspace) {
        return await this.model.findOne({ id_user: user_id, id_workspace });
    }

    async deleteByWorkspaceId(workspace_id) {
        return await this.model.deleteMany({ id_workspace: workspace_id });
    }

    async getMembersByWorkspaceId(workspace_id) {
        return await this.model
            .find({ id_workspace: workspace_id })
            .populate("id_user", "userName email");
    }

    // Obtiene solo los ObjectId de usuario de los miembros del workspace
    async getMemberUserIdsByWorkspaceId(workspace_id) {
        return await this.model.distinct("id_user", { id_workspace: workspace_id });
    }
}

const memberRepository = new MemberRepository();
export default memberRepository;
