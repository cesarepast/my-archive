
const fs = require("fs");

// Read the Zasqua catalogue
const descriptions = JSON.parse(
    fs.readFileSync("exports/descriptions.json", "utf8")
);

// Select documents with IIIF manifests
const manifests = descriptions
    .filter(record =>
        typeof record.iiif_manifest_url === "string" &&
        record.iiif_manifest_url.trim() !== ""
    )
    .map(record => ({
        manifestId: record.iiif_manifest_url.trim(),
        title: record.title
    }));

// Create the output directory if necessary
fs.mkdirSync("static/workspace", { recursive: true });

// Write the Mirador catalogue
fs.writeFileSync(
    "static/workspace/manifests.json",
    JSON.stringify(manifests, null, 2) + "\n"
);

console.log(
    `Mirador catalogue generated: ${manifests.length} documents.`
);
