
import Mirador from "mirador";
import { miradorImageToolsPlugin } from "mirador-image-tools";
import { fineRotationPlugin } from "./plugins/FineRotation.jsx";

fetch("./manifests.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Cannot load manuscript catalogue");
        }
        return response.json();
    })
    .then(manifests => {

        const config = {
            id: "mirador",

            catalog: manifests.map(record => ({
                manifestId: record.manifestId
            })),

            window: {
                imageToolsEnabled: true,
                imageToolsOpen: true,
                allowClose: true,
                allowMaximize: true
            },

            windows: [],

            workspace: {
                type: "mosaic"
            },

            workspaceControlPanel: {
                enabled: true
            }
        };

    Mirador.viewer(config, [
    ...miradorImageToolsPlugin,
    fineRotationPlugin
]);
    })
    .catch(error => {
        console.error(error);
        document.getElementById("mirador").textContent =
            "Unable to load the manuscript catalogue.";
    });
