const STORAGE_KEY = "taskmanager-encrypted-vault-v1";
const ITERATIONS = 250000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const terminalOutput = document.querySelector("#terminal-output");
const terminalForm = document.querySelector("#terminal-form");
const promptLabel = document.querySelector("#prompt-label");
const terminalInput = document.querySelector("#terminal-input");

let vaultKey;
let vaultSalt;
let tasks = [];
let mode = "login";
let xorDemoText = "";

const banner = String.raw`  _______          _        __  __
 |__   __|        | |      |  \/  |
    | | __ _ ___  | | __   | \  / | __ _ _ __   __ _  __ _  ___ _ __
    | |/ _${"`"} / __| | |/ /   | |\/| |/ _${"`"} | '_ \ / _${"`"} |/ _${"`"} |/ _ \ '__|
    | | (_| \__   |   <    | |  | | (_| | | | | (_| | (_| |  __/ |
    |_|\__,_|___/ |_|\_\   |_|  |_|\__,_|_| |_|\__,_|\__, |\___|_|
                                                      __/ |
                                                     |___/`;

function appendLine(text = "", colorClass = "") {
    const line = document.createElement("div");
    line.className = colorClass ? `terminal-line ${colorClass}` : "terminal-line";
    line.textContent = text;
    terminalOutput.append(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function appendInputLine(prompt, value, isCommand) {
    const line = document.createElement("div");
    line.className = "terminal-line";
    if (isCommand) {
        const promptText = document.createElement("span");
        promptText.className = "yellow";
        promptText.textContent = prompt;
        line.append(promptText, document.createTextNode(value));
    } else {
        line.textContent = `${prompt}${value}`;
    }
    terminalOutput.append(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function showPrompt(label, inputType = "text", autocomplete = "off") {
    promptLabel.textContent = label;
    promptLabel.className = label.startsWith("PS Google:") ? "yellow" : "";
    terminalInput.type = inputType;
    terminalInput.autocomplete = autocomplete;
    terminalInput.value = "";
    terminalInput.disabled = false;
    terminalInput.focus();
}

function bytesToBase64(bytes) {
    let binary = "";
    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
    });
    return btoa(binary);
}

function base64ToBytes(value) {
    return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

function xorTransform(inputBytes, keyBytes) {
    if (keyBytes.length === 0) {
        throw new Error("The XOR demo key cannot be empty.");
    }

    return Uint8Array.from(inputBytes, (byte, index) => byte ^ keyBytes[index % keyBytes.length]);
}

async function deriveKey(passphrase, salt) {
    const material = await crypto.subtle.importKey("raw", encoder.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
        material,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

async function encryptTasks() {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        vaultKey,
        encoder.encode(JSON.stringify(tasks))
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        salt: bytesToBase64(vaultSalt),
        iv: bytesToBase64(iv),
        ciphertext: bytesToBase64(new Uint8Array(ciphertext))
    }));
}

function renderTaskList() {
    if (tasks.length === 0) {
        appendLine("No Tasks Currently in List", "red");
        return;
    }

    tasks.forEach((task, index) => {
        appendLine(`${index}: ${task.text} [${task.done ? "Complete" : "Not-Complete"}]`);
    });
}

async function openVault(passphrase) {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        const vault = JSON.parse(stored);
        if (vault.version !== 1 || !vault.salt || !vault.iv || !vault.ciphertext) {
            throw new Error("The saved vault format is not supported.");
        }
        vaultSalt = base64ToBytes(vault.salt);
        vaultKey = await deriveKey(passphrase, vaultSalt);
        const plaintext = await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: base64ToBytes(vault.iv) },
            vaultKey,
            base64ToBytes(vault.ciphertext)
        );
        tasks = JSON.parse(decoder.decode(plaintext));
        if (!Array.isArray(tasks) || tasks.some((task) => typeof task.text !== "string" || typeof task.done !== "boolean")) {
            throw new Error("The saved vault contains invalid task data.");
        }
    } else {
        vaultSalt = crypto.getRandomValues(new Uint8Array(16));
        vaultKey = await deriveKey(passphrase, vaultSalt);
        tasks = [];
        await encryptTasks();
    }
}

function showLogin() {
    mode = "login";
    appendLine("--Login--");
    showPrompt("Password: ", "password", localStorage.getItem(STORAGE_KEY) ? "current-password" : "new-password");
}

function startSession() {
    mode = "command";
    appendLine("CORRECT", "green");
    showPrompt("PS Google:\\Coding\\TaskManager:$ ", "text");
}

function showCommandPrompt() {
    mode = "command";
    showPrompt("PS Google:\\Coding\\TaskManager:$ ");
}

function saveTasks() {
    return encryptTasks();
}

async function handleCommand(command) {
    const normalized = command.trim().toLowerCase();
    if (normalized === "print") {
        renderTaskList();
        showCommandPrompt();
    } else if (normalized === "add") {
        mode = "add";
        showPrompt(`Task ${tasks.length}: `);
    } else if (normalized === "remove") {
        if (tasks.length === 0) {
            appendLine("No Tasks Currently in List", "red");
            showCommandPrompt();
            return;
        }
        renderTaskList();
        mode = "remove";
        showPrompt("Index of item removing: ");
    } else if (normalized === "save") {
        try {
            await saveTasks();
            appendLine("Tasks saved successfully!", "green");
        } catch (error) {
            console.error("Unable to save encrypted tasks.", error);
            appendLine(`Save Failed: ${error.message}`, "red");
        }
        showCommandPrompt();
    } else if (normalized === "xor-demo") {
        appendLine("XOR Learning Demo - INSECURE", "red");
        appendLine("This demonstration will not be saved. Your task vault remains AES-GCM encrypted.");
        mode = "xor-text";
        showPrompt("Demo text: ");
    } else if (normalized === "help") {
        appendLine("");
        appendLine("Command Options");
        appendLine("");
        appendLine(":$ print");
        appendLine(":$ add");
        appendLine(":$ remove");
        appendLine(":$ save");
        appendLine(":$ xor-demo (educational only)");
        appendLine(":$ help");
        appendLine(":$ exit");
        showCommandPrompt();
    } else if (normalized === "exit") {
        appendLine("--- Session Ended ---");
        vaultKey = undefined;
        vaultSalt = undefined;
        tasks = [];
        mode = "restart";
        showPrompt("Press Enter to log in again: ");
    } else {
        appendLine(`"${command}" is not recognized as an internal or external command,`, "red");
        appendLine("operable program or batch file.", "red");
        showCommandPrompt();
    }
}

async function handleInput(value) {
    if (mode === "login") {
        if (value.length < 8) {
            appendLine("Password must be at least 8 characters.", "red");
            showLogin();
            return;
        }
        try {
            await openVault(value);
            startSession();
        } catch (error) {
            vaultKey = undefined;
            vaultSalt = undefined;
            tasks = [];
            if (error instanceof DOMException) {
                appendLine("INCORRECT", "red");
                showLogin();
            } else {
                console.error("Unable to open the encrypted vault.", error);
                appendLine(`ERROR: ${error.message || "Unable to open encrypted vault."}`, "red");
                showLogin();
            }
        }
    } else if (mode === "command") {
        await handleCommand(value);
    } else if (mode === "add") {
        if (!value.trim()) {
            showCommandPrompt();
            return;
        }
        tasks.push({ text: value.trim(), done: false });
        try {
            await saveTasks();
            mode = "add";
            showPrompt(`Task ${tasks.length}: `);
        } catch (error) {
            tasks.pop();
            console.error("Unable to save the new task.", error);
            appendLine(`Unable to save task: ${error.message}`, "red");
            showCommandPrompt();
        }
    } else if (mode === "remove") {
        const index = Number.parseInt(value, 10);
        if (!Number.isInteger(index) || index < 0 || index >= tasks.length) {
            appendLine("Invalid index in current list - Try Again", "red");
            showPrompt("Index of item removing: ");
            return;
        }
        const [removed] = tasks.splice(index, 1);
        try {
            await saveTasks();
            appendLine("Removed and saved successfully", "green");
            showCommandPrompt();
        } catch (error) {
            tasks.splice(index, 0, removed);
            console.error("Unable to save the task removal.", error);
            appendLine(`Unable to remove task: ${error.message}`, "red");
            showCommandPrompt();
        }
    } else if (mode === "xor-text") {
        if (!value) {
            appendLine("XOR demo cancelled.");
            showCommandPrompt();
            return;
        }
        xorDemoText = value;
        mode = "xor-key";
        showPrompt("Demo key: ", "password");
    } else if (mode === "xor-key") {
        if (!value) {
            xorDemoText = "";
            appendLine("XOR demo key cannot be empty.", "red");
            showCommandPrompt();
            return;
        }

        try {
            const keyBytes = encoder.encode(value);
            const ciphertext = xorTransform(encoder.encode(xorDemoText), keyBytes);
            const plaintext = decoder.decode(xorTransform(ciphertext, keyBytes));
            appendLine(`XOR + Base64: ${bytesToBase64(ciphertext)}`);
            appendLine(`Decoded with same key: ${plaintext}`);
            appendLine("Repeating-key XOR is not secure encryption; do not use it for real data.", "red");
            appendLine("Saved tasks continue to use AES-GCM.", "green");
        } catch (error) {
            console.error("Unable to run the XOR learning demo.", error);
            appendLine(`XOR demo failed: ${error.message}`, "red");
        }
        xorDemoText = "";
        showCommandPrompt();
    } else if (mode === "restart") {
        terminalOutput.replaceChildren();
        startTerminal();
    }
}

terminalForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const value = terminalInput.value;
    const currentMode = mode;
    const prompt = promptLabel.textContent;
    terminalInput.disabled = true;

    if (currentMode !== "login" && currentMode !== "xor-key") {
        appendInputLine(prompt, value, currentMode === "command");
    }

    try {
        await handleInput(value);
    } finally {
        if (!terminalInput.disabled) terminalInput.focus();
    }
});

function startTerminal() {
    appendLine("Task Manager");
    appendLine("Copyright © Oisin Dillon. All rights reserved.");
    banner.split("\n").forEach((line) => appendLine(line));
    try {
        appendLine(localStorage.getItem(STORAGE_KEY) ? "File Found: Browser vault" : "File Ready: Browser vault");
        showLogin();
    } catch (error) {
        console.error("Browser storage is unavailable.", error);
        appendLine("Unable to access browser storage.", "red");
        terminalInput.disabled = true;
    }
}

startTerminal();
