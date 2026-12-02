import BaseRepository from "./base.repository.js";
import channelModel from "../models/channel.model.js";

class ChannelRepository extends BaseRepository {
    constructor() {
        super(channelModel);
    }

    async getChannelsByWorkspaceId(workspace_id) {
        return await this.model.find({ id_workspace: workspace_id });
    }

    async updateById(channelId, name, description) {
        return await this.model.findByIdAndUpdate(
            channelId,
            { name, description },
            { returnDocument: "after" }
        );
    }

    async deleteByWorkspaceId(workspace_id) {
        return await this.model.deleteMany({ id_workspace: workspace_id });
    }
}

const channelRepository = new ChannelRepository();
export default channelRepository;
