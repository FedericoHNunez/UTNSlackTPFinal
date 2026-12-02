import BaseRepository from "./base.repository.js";
import workspaceModel from "../models/workspace.model.js";

class WorkspaceRepository extends BaseRepository {
    constructor() {
        super(workspaceModel);
    }
}

const workspaceRepository = new WorkspaceRepository();
export default workspaceRepository;
