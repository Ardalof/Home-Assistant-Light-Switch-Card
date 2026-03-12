# 💡 Modern Light Switch Card for Home Assistant
<img width="504" height="602" alt="image" src="https://github.com/user-attachments/assets/270a962d-cc93-4a78-84ef-b046bdcd6294" />

A minimalist and elegant card for Home Assistant to control multiple lights and switches. Each row features a custom icon, name, and a toggle that "glows" with your chosen color when active.

---

## ✨ Features
* **Individual Toggles:** Each light/switch has its own dedicated control.
* **Glow Effect:** Icons and toggles illuminate with a custom color when turned ON.
* **Visual Hierarchy:** Dimmed appearance when OFF to maintain a clean look.
* **Highly Customizable:** Define unique icons and colors for every entity.

---

## 🚀 Installation

### 1. Upload the File
Upload `light-switch-card.js` to your Home Assistant `www` directory:
`/config/www/light-switch-card.js`

### 2. Register Resource
Add the resource to your `ui-lovelace.yaml` or via the **Resources** menu in the UI:
* **URL:** `/local/light-switch-card.js`
* **Type:** `JavaScript Module`

### 3. Restart
Restart Home Assistant or refresh your dashboard to initialize the new card.

---

## 🛠️ Dashboard Configuration

Add a **Manual Card** and use the following YAML structure:

```yaml
type: custom:light-switch-card
name: "Lighting Control"
lights:
  - entity: light.kitchen
    name: Kitchen
    icon: mdi:light-flood-down
    color: orange
  - entity: switch.dinner_table
    name: Dining Table
    icon: mdi:vanity-light
    color: deep-orange
  - entity: light.living_room
    name: Living Room
    icon: mdi:ceiling-light
    color: "#ff9500"
  - entity: light.ambient_tv
    name: Ambient TV
    icon: mdi:television-ambient-light
    color: "cyan"
