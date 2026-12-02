import memberRepository from "../repositories/member.repository.js";
import ServerError from "../helpers/error.helper.js";

// Verifica que la membresía exista y pertenezca al workspace actual
async function memberMiddleware(req, res, next) {
    const { member_id } = req.params;
    const member_selected = await memberRepository.getById(member_id);

    if (
        !member_selected ||
        (req.workspace_selected &&
            member_selected.id_workspace.toString() !== req.workspace_selected._id.toString())
    ) {
        throw new ServerError("No se encontró la membresía en este espacio de trabajo.", 404);
    }

    req.member_selected = member_selected;
    next();
}

export default memberMiddleware;
