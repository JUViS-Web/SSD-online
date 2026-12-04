import { createProtocolForm } from "./protocol-form.js";

export function openProtocolForm(container, onClose) {
    container.innerHTML = "";

    createProtocolForm(container, onClose);
}
