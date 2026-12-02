import BaseRepository from "./base.repository.js";
import invitationModel from "../models/invitation.model.js";

class InvitationRepository extends BaseRepository {
    constructor() {
        super(invitationModel);
    }
}

const invitationRepository = new InvitationRepository();
export default invitationRepository;
