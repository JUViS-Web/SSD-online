import { createProtocolForm } from "./protocol-form.js";

export function openProtocolForm(container) {
    container.innerHTML = "";

    createProtocolForm(container);
}
