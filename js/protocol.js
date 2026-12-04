import { createProtocolForm } from "./protocol-form.js?v=20261204-5";

export function openProtocolForm(container, onClose) {
    container.innerHTML = "";

    createProtocolForm(container, onClose);
}
