import mongoose from "mongoose";
import connectMongoDB from "../config/mongo.configDB.js";
import directMessageModel from "../models/directMessage.model.js";
import memberModel from "../models/member.model.js";

const isDryRun = process.argv.includes("--dry-run");

// Obtiene los workspaces que comparten ambos usuarios y desde cuándo
// el último de los dos ya era miembro (momento mínimo en que pudo existir el mensaje).
async function getSharedWorkspaces(userA, userB) {
    const memberships = await memberModel
        .find({ id_user: { $in: [userA, userB] } })
        .select("id_user id_workspace createdAt")
        .lean();

    const byWorkspace = new Map();

    for (const membership of memberships) {
        const workspaceKey = String(membership.id_workspace);
        const entry = byWorkspace.get(workspaceKey) || {
            workspaceId: membership.id_workspace,
            joinedAt: new Map(),
        };
        entry.joinedAt.set(String(membership.id_user), new Date(membership.createdAt));
        byWorkspace.set(workspaceKey, entry);
    }

    return [...byWorkspace.values()]
        .filter(
            (entry) =>
                entry.joinedAt.has(String(userA)) && entry.joinedAt.has(String(userB))
        )
        .map((entry) => ({
            workspaceId: entry.workspaceId,
            availableFrom: new Date(
                Math.max(
                    entry.joinedAt.get(String(userA)).getTime(),
                    entry.joinedAt.get(String(userB)).getTime()
                )
            ),
        }));
}

function pickWorkspace(sharedWorkspaces, messageDate) {
    if (sharedWorkspaces.length === 0) return null;

    const alreadyAvailable = sharedWorkspaces.filter(
        (workspace) => workspace.availableFrom <= messageDate
    );
    const candidates = alreadyAvailable.length > 0 ? alreadyAvailable : sharedWorkspaces;

    // Si hay varios, elige el workspace compartido más reciente: es el más probable
    // como contexto en el que se envió el mensaje.
    candidates.sort((a, b) => b.availableFrom - a.availableFrom);

    return candidates[0].workspaceId;
}

async function main() {
    await connectMongoDB();

    const messages = await directMessageModel
        .find({
            $or: [{ id_workspace: { $exists: false } }, { id_workspace: null }],
        })
        .select("_id id_sender id_receiver createdAt")
        .lean();

    console.log(
        `Mensajes directos sin workspace: ${messages.length}${isDryRun ? " (simulación)" : ""}`
    );

    const sharedWorkspacesCache = new Map();
    let updated = 0;
    let skipped = 0;

    for (const message of messages) {
        const pairKey = `${message.id_sender}|${message.id_receiver}`;
        let sharedWorkspaces = sharedWorkspacesCache.get(pairKey);

        if (!sharedWorkspaces) {
            sharedWorkspaces = await getSharedWorkspaces(
                message.id_sender,
                message.id_receiver
            );
            sharedWorkspacesCache.set(pairKey, sharedWorkspaces);
        }

        const workspaceId = pickWorkspace(
            sharedWorkspaces,
            new Date(message.createdAt)
        );

        if (!workspaceId) {
            skipped += 1;
            console.warn(
                `Sin workspace compartido para ${message._id} (${message.id_sender} <-> ${message.id_receiver})`
            );
            continue;
        }

        if (!isDryRun) {
            await directMessageModel.updateOne(
                { _id: message._id },
                { $set: { id_workspace: workspaceId } }
            );
        }

        updated += 1;
    }

    console.log(`Mensajes actualizados: ${updated}`);
    console.log(`Mensajes omitidos: ${skipped}`);

    if (isDryRun) {
        console.log("Simulación finalizada. Ejecutá sin --dry-run para aplicar los cambios.");
    }
}

main()
    .catch((error) => {
        console.error("Error ejecutando el backfill de mensajes directos:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
