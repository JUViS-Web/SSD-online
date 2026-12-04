import { initializeAuth } from "./auth.js";

const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");
const protocolSection = document.getElementById("protocolSection");

// Protokollfunktionen bleiben gesperrt, bis die PIN-Anmeldung fertig eingerichtet ist.
dashboard.hidden = true;
protocolSection.hidden = true;
authSection.hidden = false;

initializeAuth(authSection);
