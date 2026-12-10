
// =====================================
// YOUTUBE DOWNLOADER
// JavaScript
// =====================================

const videoURL = document.getElementById("videoURL");
const analyzeBtn = document.getElementById("analyzeBtn");
const downloadBtn = document.getElementById("downloadBtn");
const videoTitle = document.getElementById("videoTitle");
const videoStatus = document.getElementById("videoStatus");
const thumbnail = document.getElementById("thumbnail");
const format = document.getElementById("format");
const downloadHistory = document.getElementById("downloadHistory");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

let currentVideoURL = null;
let currentVideoName = null;
let videoElement = null;

// =====================================
// SUPPORTED VIDEO FORMATS
// =====================================

const supportedFormats = [
    "mp4",
    "webm",
    "ogg",
    "ogv"
];

// =====================================
// CHECK VIDEO URL
// =====================================

function getVideoInformation(url) {
    try {
        const parsedURL = new URL(url);

        if (!["https:", "http:"].includes(parsedURL.protocol)) {
            throw new Error("Only HTTP and HTTPS URLs are supported.");
        }

        const filename = decodeURIComponent(
            parsedURL.pathname.split("/").pop()
        );

        const extension = filename.split(".").pop().toLowerCase();

        if (!supportedFormats.includes(extension)) {
            throw new Error("Unsupported video format.");
        }

        return {
            url: parsedURL.href,
            filename: filename,
            extension: extension
        };

    } catch (error) {
        throw new Error(error.message || "Please enter a valid video URL.");
    }
}

// =====================================
// ANALYZE VIDEO
// =====================================

analyzeBtn.addEventListener("click", analyzeVideo);

function analyzeVideo() {

    const url = videoURL.value.trim();

    if (!url) {
        showMessage("Please enter a video URL.", "error");
        return;
    }

    try {

        const information = getVideoInformation(url);

        currentVideoURL = information.url;
        currentVideoName = information.filename;

        videoTitle.textContent = information.filename;
        videoStatus.textContent =
            "Checking video availability...";

        downloadBtn.disabled = true;

        if (videoElement) {
            videoElement.remove();
            videoElement = null;
        }

        thumbnail.innerHTML = "";

        videoElement = document.createElement("video");

        videoElement.controls = true;
        videoElement.preload = "metadata";
        videoElement.src = currentVideoURL;

        videoElement.style.width = "100%";
        videoElement.style.height = "100%";
        videoElement.style.minHeight = "200px";
        videoElement.style.objectFit = "contain";

        thumbnail.appendChild(videoElement);

        videoElement.addEventListener("loadedmetadata", () => {

            videoStatus.textContent =
                "Video ready! " +
                Math.round(videoElement.duration) +
                " seconds.";

            downloadBtn.disabled = false;

            showMessage("Video is ready to download!", "success");

        }, { once: true });

        videoElement.addEventListener("error", () => {

            videoStatus.textContent =
                "Video could not be loaded.";

            downloadBtn.disabled = true;

            showMessage(
                "Unable to access this video. Check its URL and permissions.",
                "error"
            );

        }, { once: true });

    } catch (error) {

        resetPreview();

        showMessage(error.message, "error");

    }
}

// =====================================
// DOWNLOAD VIDEO
// =====================================

downloadBtn.addEventListener("click", downloadVideo);

function downloadVideo() {

    if (!currentVideoURL || !currentVideoName) {
        showMessage("Analyze a video first.", "error");
        return;
    }

    const selectedFormat = format.value;

    if (selectedFormat === "mp4" &&
        !currentVideoName.toLowerCase().endsWith(".mp4")) {

        showMessage(
            "MP4 conversion is not available. The original format will be preserved.",
            "error"
        );

        return;
    }

    // Use the browser's download handling.
    const link = document.createElement("a");

    link.href = currentVideoURL;
    link.download = currentVideoName;
    link.rel = "noopener";

    document.body.appendChild(link);
    link.click();
    link.remove();

    addToHistory(currentVideoName);

    showMessage(
        "Download requested! Check your browser's downloads.",
        "success"
    );
}

// =====================================
// DOWNLOAD HISTORY
// =====================================

function addToHistory(filename) {

    const emptyMessage = downloadHistory.querySelector("p");

    if (emptyMessage) {
        emptyMessage.remove();
    }

    const item = document.createElement("div");

    item.className = "history-item";

    const name = document.createElement("span");
    name.textContent = filename;

    const status = document.createElement("span");
    status.textContent = "Download requested";

    item.style.display = "flex";
    item.style.justifyContent = "space-between";
    item.style.gap = "10px";
    item.style.padding = "12px";
    item.style.borderBottom = "1px solid #ddd";
    item.style.flexWrap = "wrap";

    item.appendChild(name);
    item.appendChild(status);

    downloadHistory.prepend(item);
}

// =====================================
// CLEAR HISTORY
// =====================================

clearHistoryBtn.addEventListener("click", () => {

    downloadHistory.innerHTML = "<p>No downloads yet.</p>";

});

// =====================================
// RESET PREVIEW
// =====================================

function resetPreview() {

    currentVideoURL = null;
    currentVideoName = null;

    downloadBtn.disabled = true;

    if (videoElement) {
        videoElement.remove();
        videoElement = null;
    }

    thumbnail.innerHTML = `
        <span>▶</span>
        <p>Your video preview will appear here.</p>
    `;

    videoTitle.textContent = "No video selected";
    videoStatus.textContent = "Waiting for a video URL...";
}

// =====================================
// MESSAGE SYSTEM
// =====================================

function showMessage(message, type) {

    let messageBox = document.getElementById("messageBox");

    if (!messageBox) {

        messageBox = document.createElement("div");

        messageBox.id = "messageBox";

        messageBox.style.padding = "14px";
        messageBox.style.margin = "20px auto";
        messageBox.style.borderRadius = "8px";
        messageBox.style.textAlign = "center";

        document.querySelector(".hero").appendChild(messageBox);
    }

    messageBox.textContent = message;

    if (type === "success") {
        messageBox.style.background = "#e1f5e4";
        messageBox.style.color = "#176b2c";
    } else {
        messageBox.style.background = "#ffe1e1";
        messageBox.style.color = "#a00000";
    }
}

// =====================================
// ENTER KEY SUPPORT
// =====================================

videoURL.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        analyzeVideo();
    }

});

// =====================================
// STARTUP
// =====================================

console.log("YouTube Downloader loaded successfully!");

