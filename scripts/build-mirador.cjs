
const fs = require("fs");
const { execSync } = require("child_process");

// Copy the updated catalogue into the Mirador project
fs.mkdirSync("mirador-app/public", { recursive: true });

fs.copyFileSync(
    "static/workspace/manifests.json",
    "mirador-app/public/manifests.json"
);

// Compile the advanced Mirador viewer
console.log("Building advanced Mirador viewer...");

execSync("npx vite build --base=./", {
    cwd: "mirador-app",
    stdio: "inherit"
});

// Remove previously compiled Mirador assets
fs.rmSync("static/workspace/assets", {
    recursive: true,
    force: true
});

// Copy the compiled viewer into Zasqua
fs.cpSync(
    "mirador-app/dist",
    "static/workspace",
    { recursive: true }
);

console.log("Advanced Mirador workspace updated.");
