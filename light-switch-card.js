(function () {
  "use strict";

  function injectFont() {
    const id = "lsc-font";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800&display=swap";
      document.head.appendChild(link);
    }
  }

  function injectKeyframes() {
    const id = "lsc-keyframes";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id;
      s.textContent = `
        @keyframes lsc-pulse { 0%,100%{transform:scale(1);opacity:.9} 50%{transform:scale(1.1);opacity:1} }
        @keyframes lsc-flicker { 0%,100%{opacity:1} 45%{opacity:.8} 55%{opacity:.9} }
        @keyframes lsc-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes lsc-glow { 0%,100%{box-shadow:0 0 12px var(--c)55,0 4px 20px var(--c)22} 50%{box-shadow:0 0 22px var(--c)88,0 4px 28px var(--c)44} }
      `;
      document.head.appendChild(s);
    }
  }

  class LightSwitchCard extends HTMLElement {
    constructor() {
      super();
      this._config = {};
      this._hass = null;
    }

    static getStubConfig() { return { lights: [] }; }

    setConfig(config) {
      if (!config.lights?.length) throw new Error("Please define lights array");
      this._config = config;
    }

    set hass(hass) {
      this._hass = hass;
      this._render();
    }

    getCardSize() { return Math.ceil((this._config.lights || []).length / 2) + 1; }

    _toggle(entity) {
      if (!this._hass) return;
      const domain = entity.startsWith("light.") ? "light" : "switch";
      const isOn = this._hass.states[entity]?.state === "on";
      this._hass.callService(domain, isOn ? "turn_off" : "turn_on", { entity_id: entity });
    }

    _hex(color) {
      const map = { "orange":"#ff9500","deep-orange":"#ff6035","amber":"#ffbf00","yellow":"#ffd600","red":"#ff3b30","pink":"#ff2d55","warm-white":"#ffcc80" };
      return map[color] || color || "#ff9500";
    }

    _render() {
      if (!this._hass || !this._config) return;
      injectFont();
      injectKeyframes();

      const cfg = this._config;
      const lights = cfg.lights || [];

      const items = lights.map((light) => {
        const entity = light.entity;
        const isOn = this._hass.states[entity]?.state === "on";
        const name = light.name || this._hass.states[entity]?.attributes.friendly_name || entity;
        const icon = light.icon || "mdi:lightbulb";
        const c = this._hex(light.color);

        const wrapStyle = isOn
          ? `background:${c}25;box-shadow:0 0 16px ${c}55;animation:lsc-pulse 2.5s ease-in-out infinite;--c:${c}`
          : `background:rgba(255,255,255,0.05)`;

        const iconStyle = isOn
          ? `color:${c};filter:drop-shadow(0 0 5px ${c});animation:lsc-flicker 3s ease-in-out infinite`
          : `color:rgba(255,255,255,0.2)`;

        const raysStyle = isOn
          ? `position:absolute;inset:-7px;border-radius:50%;border:1.5px dashed ${c}66;animation:lsc-spin 10s linear infinite`
          : `display:none`;

        const itemBg = isOn
          ? `background:linear-gradient(160deg,${c}18 0%,${c}08 60%,transparent 100%);border:1px solid ${c}30;box-shadow:0 4px 18px ${c}20,inset 0 1px 0 ${c}20`
          : `background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06)`;

        const nameColor = isOn ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.3)";
        const dotStyle = isOn
          ? `width:5px;height:5px;border-radius:50%;background:${c};box-shadow:0 0 8px ${c}`
          : `width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,0.12)`;

        return `
          <div data-entity="${entity}" style="
            ${itemBg};
            border-radius:14px;
            padding:14px 10px;
            cursor:pointer;
            position:relative;
            overflow:hidden;
            display:flex;
            flex-direction:column;
            align-items:center;
            gap:7px;
            min-height:95px;
            justify-content:center;
            transition:transform 0.15s;
            -webkit-tap-highlight-color:transparent;
          ">
            <div style="position:relative;width:46px;height:46px;display:flex;align-items:center;justify-content:center;border-radius:50%;${wrapStyle};transition:all 0.3s">
              <div style="${raysStyle}"></div>
              <ha-icon icon="${icon}" style="${iconStyle};--mdc-icon-size:22px"></ha-icon>
            </div>
            <div style="font-family:'Nunito',sans-serif;font-size:12px;font-weight:700;color:${nameColor};text-align:center;line-height:1.2;transition:color 0.3s">${name}</div>
            <div style="${dotStyle}"></div>
          </div>
        `;
      }).join("");

      this.innerHTML = `
        <ha-card style="
          background:#0d0f14;border-radius:20px;padding:16px;border:1px solid rgba(255,255,255,0.07);box-shadow:0 8px 32px rgba(0,0,0,0.5),inset 0 1px 0 rgba(255,255,255,0.04);
        ">
          <div style="font-family:'Nunito',sans-serif;font-size:11px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:rgba(255,255,255,0.35);margin-bottom:14px;padding:0 2px">
            ${cfg.name || "Verlichting"}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            ${items}
          </div>
        </ha-card>
      `;

      this.querySelectorAll("[data-entity]").forEach(el => {
        el.addEventListener("click", () => this._toggle(el.dataset.entity));
        el.addEventListener("mousedown", () => el.style.transform = "scale(0.94)");
        el.addEventListener("mouseup", () => el.style.transform = "scale(1)");
        el.addEventListener("touchstart", () => el.style.transform = "scale(0.94)", {passive:true});
        el.addEventListener("touchend", () => el.style.transform = "scale(1)", {passive:true});
      });
    }
  }

  if (!customElements.get("light-switch-card")) {
    customElements.define("light-switch-card", LightSwitchCard);
    console.info("%c LIGHT-SWITCH-CARD %c v3 ", "background:#ff9500;color:#000;font-weight:bold;padding:2px 6px", "background:#1c1510;color:#ff9500;padding:2px 6px");
  }

  window.customCards = window.customCards || [];
  if (!window.customCards.find(c => c.type === "light-switch-card")) {
    window.customCards.push({ type: "light-switch-card", name: "Light Switch Card", description: "Warm cozy light grid", preview: true });
  }
})();
