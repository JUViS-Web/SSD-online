export function createProtocolForm(container, onClose = () => {}) {
    container.innerHTML = `
      <div class="form-header protocol-top">
        <div><h2>Neues Einsatzprotokoll</h2><p>SSD-Einsatzdokumentation</p></div>
        <button type="button" class="secondary-button" id="cancelProtocol">Zurück</button>
      </div>
      <form id="protocolForm">
        <div class="protocol-number"><span>Protokollnummer</span><strong>Wird beim Speichern automatisch vergeben</strong></div>

        <fieldset><legend>1. Patienteninformationen</legend>
          <div class="form-grid">
            <label>Nachname *<input name="last_name" autocomplete="off" required></label>
            <label>Vorname *<input name="first_name" autocomplete="off" required></label>
            <label>Geburtsdatum (optional)<input type="date" name="birth_date" id="birthDate"></label>
            <label>Alter<input name="age" id="patientAge" type="number" min="0" max="120" readonly placeholder="Wird berechnet"></label>
            <label>Klasse<input name="class_name" placeholder="z. B. 7a"></label>
            <label>Geschlecht<select name="gender"><option value="">Bitte auswählen</option><option>Weiblich</option><option>Männlich</option><option> divers</option><option>Keine Angabe</option></select></label>
          </div>
        </fieldset>

        <fieldset><legend>2. Beschwerden</legend>
          <p class="field-hint">Mehrfachauswahl möglich.</p>
          <div class="choice-grid">
            ${["Übelkeit","Schwindelgefühl","Erbrechen","Wunde","Allergische Reaktion","Kopfschmerzen","Schmerzen","Atemnot","Sonstiges"].map(x=>`<label class="choice"><input type="checkbox" name="symptoms" value="${x}"><span>${x}</span></label>`).join("")}
          </div>
          <label>Sonstige Beschwerden / Ergänzungen<textarea name="symptoms_other" rows="2"></textarea></label>
        </fieldset>

        <fieldset><legend>3. Bewusstsein</legend>
          <div class="choice-grid">
            ${["Vorhanden","Getrübt","Bewusstlos"].map(x=>`<label class="choice"><input type="radio" name="consciousness" value="${x}" required><span>${x}</span></label>`).join("")}
          </div>
          <label id="unconsciousSinceWrap" hidden>Bewusstlos seit / Zeitpunkt<input type="datetime-local" name="unconscious_since"></label>
        </fieldset>

        <fieldset><legend>4. Allgemeinzustand</legend>
          <div class="choice-grid">
            ${["Normal","Blass","Kaltschweißig","Fieber"].map(x=>`<label class="choice"><input type="checkbox" name="general_state" value="${x}"><span>${x}</span></label>`).join("")}
          </div>
          <label id="temperatureWrap" hidden>Temperatur in °C<input type="number" name="temperature" min="30" max="45" step="0.1" placeholder="z. B. 38,5"></label>
        </fieldset>

        <fieldset><legend>5. Verletzungen</legend>
          <label>Verletzungsart<select name="injury_type" id="injuryType">
            <option value="Keine">Keine</option><option>Schürfwunde</option><option>Schnittwunde</option><option>Platzwunde</option><option>Prellung</option><option>Stauchung / Verstauchung</option><option>Verdacht auf Knochenbruch</option><option>Verbrennung</option><option>Verätzung</option><option>Blutung</option><option>Fremdkörper</option><option>Sonstige Verletzung</option>
          </select></label>
          <p class="field-hint">Betroffene Körperstellen in der Grafik markieren (Vorder- und Rückseite).</p>
          <div class="body-diagrams">
            <div><strong>Vorderseite</strong><svg class="body-map" viewBox="0 0 160 270" data-side="Vorderseite" role="img" aria-label="Körpergrafik Vorderseite">
              <circle cx="80" cy="24" r="17"/><path d="M65 45 Q80 39 95 45 L108 105 L99 112 L94 88 L100 151 L92 151 L89 235 L75 235 L71 151 L68 235 L54 235 L61 151 L66 88 L61 112 L52 105 Z"/><path d="M64 49 L38 120 L46 124 L70 73 M96 49 L122 120 L114 124 L90 73"/>
              <g class="map-points"><circle data-point="Tête" cx="80" cy="24" r="5"/><circle data-point="Brust" cx="80" cy="75" r="5"/><circle data-point="Bauch" cx="80" cy="112" r="5"/><circle data-point="Arm links" cx="49" cy="98" r="5"/><circle data-point="Arm rechts" cx="111" cy="98" r="5"/><circle data-point="Bein links" cx="62" cy="190" r="5"/><circle data-point="Bein rechts" cx="91" cy="190" r="5"/></g>
            </svg></div>
            <div><strong>Rückseite</strong><svg class="body-map" viewBox="0 0 160 270" data-side="Rückseite" role="img" aria-label="Körpergrafik Rückseite">
              <circle cx="80" cy="24" r="17"/><path d="M65 45 Q80 39 95 45 L108 105 L99 112 L94 88 L100 151 L92 151 L89 235 L75 235 L71 151 L68 235 L54 235 L61 151 L66 88 L61 112 L52 105 Z"/><path d="M64 49 L38 120 L46 124 L70 73 M96 49 L122 120 L114 124 L90 73"/>
              <g class="map-points"><circle data-point="Hinterkopf" cx="80" cy="24" r="5"/><circle data-point="Rücken" cx="80" cy="83" r="5"/><circle data-point="Gesäß" cx="80" cy="135" r="5"/><circle data-point="Arm links hinten" cx="49" cy="98" r="5"/><circle data-point="Arm rechts hinten" cx="111" cy="98" r="5"/><circle data-point="Bein links hinten" cx="62" cy="190" r="5"/><circle data-point="Bein rechts hinten" cx="91" cy="190" r="5"/></g>
            </svg></div>
          </div>
          <div id="selectedBodyAreas" class="selected-areas">Noch keine Körperstelle markiert.</div>
          <input type="hidden" name="body_areas" id="bodyAreas">
          <label>Genaue Beschreibung der Verletzung<textarea name="injury_description" rows="3"></textarea></label>
        </fieldset>

        <fieldset><legend>6. Herz und Kreislauf</legend>
          <div id="vitalMeasurements"></div>
          <button type="button" class="secondary-button add-measurement" id="addMeasurement">+ Messung hinzufügen</button>
        </fieldset>

        <fieldset><legend>7. Weitere Maßnahmen</legend>
          <label>Durchgeführte Maßnahmen<textarea name="measures" rows="4" placeholder="Maßnahmen und Verlauf dokumentieren …"></textarea></label>
        </fieldset>

        <fieldset><legend>8. Verbleib und Abschluss</legend>
          <label>Verbleib<select name="disposition" id="disposition" required><option value="">Bitte auswählen</option><option>Unterricht</option><option>Abgeholt</option><option>Rettungsdienst</option><option>Arzt</option><option>Sanitätsraum</option></select></label>
          <label id="doctorWrap" hidden>Arzt / Praxis<input name="doctor_name"></label>
          <label>Eltern benachrichtigt<select name="parents_notified" required><option value="">Bitte auswählen</option><option>Ja</option><option>Nein</option><option>Nicht erreicht</option></select></label>
          <label>Unterschrift (Finger oder Apple Pencil)</label>
          <canvas id="signatureCanvas" class="signature-canvas" aria-label="Unterschriftenfeld"></canvas>
          <button type="button" class="secondary-button" id="clearSignature">Unterschrift löschen</button>
        </fieldset>

        <p class="form-note">Pflichtfelder sind mit * gekennzeichnet. Die Protokollnummer wird erst beim Speichern zentral vergeben.</p>
        <button type="button" id="saveProtocolButton" disabled>Protokoll speichern – wird eingerichtet</button>
        <button type="button" class="secondary-button" id="exportPdfButton" disabled>PDF erstellen – folgt nach dem Speichern</button>
      </form>`;

    const form = container.querySelector("#protocolForm");
    const birth = form.elements.birth_date;
    const age = form.elements.age;
    birth.addEventListener("change", () => {
      if (!birth.value) { age.value = ""; return; }
      const d = new Date(birth.value + "T12:00:00");
      const now = new Date();
      let years = now.getFullYear() - d.getFullYear();
      if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) years--;
      age.value = years >= 0 ? years : "";
    });
    form.querySelectorAll('input[name="consciousness"]').forEach(el => el.addEventListener("change", () => {
      form.querySelector("#unconsciousSinceWrap").hidden = form.elements.consciousness.value !== "Bewusstlos";
    }));
    form.querySelectorAll('input[name="general_state"]').forEach(el => el.addEventListener("change", () => {
      form.querySelector("#temperatureWrap").hidden = ![...form.querySelectorAll('input[name="general_state"]:checked')].some(x=>x.value==="Fieber");
    }));
    form.elements.disposition.addEventListener("change", () => form.querySelector("#doctorWrap").hidden = form.elements.disposition.value !== "Arzt");

    let measurementCount = 0;
    function addMeasurement() {
      measurementCount++;
      const row = document.createElement("div");
      row.className = "measurement-row";
      row.innerHTML = `<div class="measurement-heading"><strong>Messung ${measurementCount}</strong><button type="button" class="remove-measurement secondary-button">Entfernen</button></div>
        <label>Uhrzeit<input type="time" name="vital_time[]"></label>
        <div class="form-grid"><label>Puls (Schläge/min)<input type="number" name="pulse[]" min="0" max="300"></label><label>Blutdruck (mmHg)<input type="text" name="blood_pressure[]" placeholder="z. B. 120/80"></label></div>`;
      row.querySelector(".remove-measurement").addEventListener("click",()=>row.remove());
      form.querySelector("#vitalMeasurements").append(row);
    }
    form.querySelector("#addMeasurement").addEventListener("click", addMeasurement);
    addMeasurement();

    const selectedAreas = new Set();
    function updateAreas() {
      form.querySelector("#bodyAreas").value = [...selectedAreas].join(", ");
      form.querySelector("#selectedBodyAreas").textContent = selectedAreas.size ? [...selectedAreas].join(" · ") : "Noch keine Körperstelle markiert.";
    }
    form.querySelectorAll(".body-map [data-point]").forEach(point => point.addEventListener("click",()=>{
      const key = point.closest("svg").dataset.side + ": " + point.dataset.point;
      if(selectedAreas.has(key)){selectedAreas.delete(key);point.classList.remove("selected");}
      else {selectedAreas.add(key);point.classList.add("selected");}
      updateAreas();
    }));

    const canvas = form.querySelector("#signatureCanvas");
    const ctx = canvas.getContext("2d");
    let drawing = false, hasSignature = false;
    function resizeCanvas() {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const old = hasSignature ? canvas.toDataURL() : null;
      canvas.width = rect.width * ratio; canvas.height = rect.height * ratio;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#20232a";
      if(old){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0,rect.width,rect.height);img.src=old;}
    }
    resizeCanvas();
    if ("ResizeObserver" in window) new ResizeObserver(resizeCanvas).observe(canvas);
    function position(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
    canvas.addEventListener("pointerdown",e=>{drawing=true;hasSignature=true;canvas.setPointerCapture(e.pointerId);const p=position(e);ctx.beginPath();ctx.moveTo(p.x,p.y);});
    canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=position(e);ctx.lineTo(p.x,p.y);ctx.stroke();});
    ["pointerup","pointercancel","lostpointercapture"].forEach(n=>canvas.addEventListener(n,()=>drawing=false));
    form.querySelector("#clearSignature").addEventListener("click",()=>{ctx.clearRect(0,0,canvas.width,canvas.height);hasSignature=false;});
    form.querySelector("#cancelProtocol").addEventListener("click",onClose);
  }
