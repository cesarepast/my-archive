
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");

const project = path.resolve(__dirname, "..");
const deploy = path.join(os.homedir(), "my-archive-deploy");
const publicDir = path.join(project, "public");
const remote = "https://github.com/cesarepast/my-archive.git";

function run(command, args, cwd) {
    execFileSync(command, args, {
        cwd,
        stdio: "inherit"
    });
}

function read(command, args, cwd) {
    return execFileSync(command, args, {
        cwd,
        encoding: "utf8"
    }).trim();
}

try {
    console.log("\nChecking repositories...");

    if (read("git", ["branch", "--show-current"], project) !== "main") {
        throw new Error("Source repository must be on main.");
    }

    if (read("git", ["branch", "--show-current"], deploy) !== "gh-pages") {
        throw new Error("Deployment repository must be on gh-pages.");
    }

    if (read("git", ["remote", "get-url", "--push", "origin"], deploy) !== remote) {
        throw new Error("Unexpected deployment remote.");
    }

    if (read("git", ["status", "--porcelain"], deploy)) {
        throw new Error("Deployment repository has uncommitted changes.");
    }

    run("git", ["pull", "--ff-only", "origin", "gh-pages"], deploy);

    console.log("\nValidating research data...");
    run("npm", ["run", "validate"], project);

    console.log("\nPreparing a clean build...");

    if (fs.existsSync(publicDir)) {
        fs.rmSync(publicDir, {
            recursive: true,
            force: true
        });
    }

    console.log("\nBuilding website...");
    run("npm", ["run", "build"], project);

    if (!fs.existsSync(path.join(publicDir, "index.html"))) {
        throw new Error("Generated website is missing.");
    }

    console.log("\nSynchronizing deployment repository...");

    run("rsync", [
        "-av",
        "--delete",
        "--exclude=/.git/",
        "--exclude=/.gitignore",
        "--exclude=/.nojekyll",
        "--exclude=/CNAME",
        "--exclude=/LICENSE",
        "--exclude=/NOTICE",
        "--exclude=/licenses/",
        "--exclude=.DS_Store",
        publicDir + "/",
        deploy + "/"
    ], project);

    run("git", ["add", "-A"], deploy);

    if (read("git", ["status", "--porcelain"], deploy)) {
        run("git", [
            "commit",
            "-m",
            "Update research archive"
        ], deploy);
    } else {
        console.log("No website changes to commit.");
    }

    console.log("\nPublishing website...");
    run("git", ["push", "origin", "gh-pages"], deploy);

    console.log("\nDeployment successful.");
    console.log("https://archive.cesarepastorino.com/");

} catch (error) {
    console.error("\nDeployment stopped:", error.message);
    process.exit(1);
}
