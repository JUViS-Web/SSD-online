import { openProtocolForm } from "./protocol.js";

const newProtocolButton = document.getElementById("newProtocolButton");
const dashboard = document.getElementById("dashboard");
const protocolSection = document.getElementById("protocolSection");

newProtocolButton.addEventListener("click", () => {
    dashboard.hidden = true;
    protocolSection.hidden = false;

    openProtocolForm(protocolSection);
});
