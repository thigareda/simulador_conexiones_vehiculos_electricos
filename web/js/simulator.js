/**
 * Motor interactivo del Simulador de Cableado de Electromovilidad
 */
class WiringSimulator {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.config = null;
    this.lines = []; // Líneas conectadas por el usuario: { from, to, color, type, id }
    this.history = []; // Pila de historial para Deshacer
    this.selectedPin = null; // Primer terminal seleccionado
    this.selectedCable = null; // Cable activo del catálogo
    this.isDeleteMode = false;
    this.isShowingSolution = false;
    this.isGuidedMode = false;
    this.lastValidation = null;

    this.onStatusChange = options.onStatusChange || (() => {});
    this.onInfoClick = options.onInfoClick || (() => {});
  }

  loadModule(moduleKey) {
    this.moduleKey = moduleKey;
    this.currentModuleKey = moduleKey;
    this.config = SIMULATOR_DATA[moduleKey];
    this.lines = [];
    this.history = [];
    this.selectedPin = null;
    this.isDeleteMode = false;
    this.isShowingSolution = false;
    this.isGuidedMode = false;
    this.lastValidation = null;

    if (!this.config) {
      console.error(`Módulo ${moduleKey} no encontrado`);
      return;
    }

    // Seleccionar por defecto el primer cable
    this.selectedCable = this.config.cableTypes[0];
    this.render();
  }

  setCableType(cableId) {
    const cable = this.config.cableTypes.find(c => c.id === cableId);
    if (cable) {
      this.selectedCable = cable;
      this.isDeleteMode = false;
      this.updateControlsUI();
    }
  }

  setDeleteMode(enable) {
    this.isDeleteMode = enable;
    if (enable) {
      this.selectedPin = null;
    }
    this.updateControlsUI();
    this.renderLines();
  }

  isPanoramicV2() {
    return Boolean(this.config && this.config.layoutVariant === "bev_panoramic_v2");
  }

  getLang() {
    if (window.I18N) {
      if (typeof window.I18N.getLang === "function") return window.I18N.getLang() || "es";
      if (window.I18N.currentLang) return window.I18N.currentLang;
    }
    return "es";
  }

  pickLang(val) {
    if (!val) return "";
    if (typeof val === "string") return val;
    const lang = this.getLang();
    return val[lang] || val.es || val.en || "";
  }

  t(key, ...args) {
    return window.I18N ? window.I18N.t(key, ...args) : key;
  }

  toggleGuidedMode(forceState) {
    if (!this.config || !Array.isArray(this.config.answers)) return;
    const next = forceState !== undefined ? Boolean(forceState) : !this.isGuidedMode;
    this.isGuidedMode = next;
    if (next) {
      this.isShowingSolution = false;
      this.isDeleteMode = false;
      if (this.selectedPin) {
        this.highlightPin(this.selectedPin, false);
        this.selectedPin = null;
      }
      this.renderLines();
      this.updateGuidedHighlight(false);
    } else {
      this.clearGuidedHighlights();
      this.onStatusChange({ state: "ready", message: this.t("sim_status_guided_off") });
    }
    this.updateControlsUI();
  }

  clearGuidedHighlights() {
    document.querySelectorAll(".pin-guided-target").forEach(el => {
      el.classList.remove("pin-guided-target");
    });
  }

  getNextGuidedAnswer() {
    if (!this.config || !Array.isArray(this.config.answers)) return null;
    const ordered = [...this.config.answers].sort((a, b) => (a.step || 0) - (b.step || 0));
    for (const ans of ordered) {
      const done = this.lines.some(uLine => {
        const matchTerm = (uLine.from === ans.from && uLine.to === ans.to) ||
                          (uLine.from === ans.to && uLine.to === ans.from);
        return matchTerm && this.compareLineWithAnswer(uLine, ans) === "ok";
      });
      if (!done) return ans;
    }
    return null;
  }

  updateGuidedHighlight(autoValidateOnComplete = false) {
    this.clearGuidedHighlights();
    if (!this.isGuidedMode) return;
    const nextAns = this.getNextGuidedAnswer();
    if (!nextAns) {
      this.isGuidedMode = false;
      this.updateControlsUI();
      if (autoValidateOnComplete) {
        this.validate();
      } else {
        this.onStatusChange({ state: "success", message: this.t("sim_guided_complete") });
      }
      return;
    }
    if (nextAns.cableId) {
      this.setCableType(nextAns.cableId);
    }
    const elFrom = document.getElementById(`pin_circle_${nextAns.from}`);
    const elTo = document.getElementById(`pin_circle_${nextAns.to}`);
    if (elFrom) elFrom.classList.add("pin-guided-target");
    if (elTo) elTo.classList.add("pin-guided-target");

    const stageObj = (this.config.guidedStages || []).find(s => s.stage === nextAns.stage);
    const stageTitle = stageObj ? this.pickLang(stageObj.title) : `Etapa ${nextAns.stage || 1}`;
    const stageRationale = stageObj ? this.pickLang(stageObj.rationale) : "";
    const stepNum = nextAns.step || 1;
    const total = this.config.answers.length;
    const msg = this.t(
      "sim_guided_step_fmt",
      stepNum,
      total,
      stageTitle,
      this.getTerminalName(nextAns.from),
      this.getTerminalName(nextAns.to),
      stageRationale
    );
    this.onStatusChange({ state: "info", message: msg });
  }

  undo() {
    if (this.history.length === 0) return;
    this.isShowingSolution = false;
    const lastAction = this.history.pop();
    if (lastAction.action === "add") {
      this.lines = this.lines.filter(l => l.id !== lastAction.line.id);
      sounds.playDisconnect();
    } else if (lastAction.action === "remove") {
      this.lines.push(lastAction.line);
      sounds.playConnect();
    }
    this.lastValidation = null;
    this.renderLines();
    if (this.isGuidedMode) {
      this.updateGuidedHighlight(false);
    } else {
      this.onStatusChange({ state: "ready", message: this.t("sim_status_undo") });
    }
  }

  clear() {
    if (this.lines.length === 0 && !this.isShowingSolution) return;
    this.isShowingSolution = false;
    this.lines = [];
    this.history = [];
    this.selectedPin = null;
    this.lastValidation = null;
    sounds.playDisconnect();
    this.renderLines();
    if (this.isGuidedMode) {
      this.updateGuidedHighlight(false);
    } else {
      this.onStatusChange({ state: "ready", message: this.t("sim_status_cleared") });
    }
  }

  toggleSolution() {
    this.isShowingSolution = !this.isShowingSolution;
    this.renderLines();
    if (this.isShowingSolution) {
      this.onStatusChange({ state: "info", message: this.t("sim_status_solution_on") });
    } else {
      this.onStatusChange({ state: "ready", message: this.t("sim_status_solution_off") });
    }
  }

  normalizeConnectionSpec(line) {
    const t = line.type;
    if (t === "RSArrow" || t === "LSArrow") {
      return {
        category: "sig_dir",
        directed: true,
        source: t === "RSArrow" ? line.from : line.to,
        target: t === "RSArrow" ? line.to : line.from
      };
    }
    if (t === "RDArrow" || t === "LDArrow") {
      return {
        category: "pwr_dir",
        directed: true,
        source: t === "RDArrow" ? line.from : line.to,
        target: t === "RDArrow" ? line.to : line.from
      };
    }
    return {
      category: t,
      directed: false,
      source: line.from,
      target: line.to
    };
  }

  compareLineWithAnswer(uLine, expected) {
    const hasCableId = Boolean(expected.cableId && uLine.cableId);
    const cableOrColorMatch = hasCableId
      ? uLine.cableId === expected.cableId
      : uLine.color.toLowerCase() === expected.color.toLowerCase();
    const uSpec = this.normalizeConnectionSpec(uLine);
    const eSpec = this.normalizeConnectionSpec(expected);

    if (uSpec.category !== eSpec.category || !cableOrColorMatch) {
      return "wrong_type";
    }
    if (uSpec.directed) {
      if (uSpec.source === eSpec.source && uSpec.target === eSpec.target) {
        return "ok";
      }
      return "wrong_dir";
    }
    return "ok";
  }

  validate() {
    this.isShowingSolution = false;
    const answers = this.config.answers;
    const userLines = this.lines;

    if (userLines.length === 0) {
      sounds.playError();
      const res = {
        success: false,
        totalAnswers: answers.length,
        userTotal: 0,
        correctCount: 0,
        missingCount: answers.length,
        errors: [this.t("sim_status_no_cables_err")]
      };
      this.lastValidation = res;
      this.renderLines();
      this.onStatusChange({ state: "error", message: this.t("sim_status_no_cables_msg"), details: res });
      return res;
    }

    let correctCount = 0;
    const errors = [];
    const matchedAnswers = new Set();

    // Comprobar cada cable del usuario
    userLines.forEach(uLine => {
      const matchedIdx = answers.findIndex((ans, idx) => {
        if (matchedAnswers.has(idx)) return false;
        const matchesTerminals = (uLine.from === ans.from && uLine.to === ans.to) ||
                                 (uLine.from === ans.to && uLine.to === ans.from);
        return matchesTerminals;
      });

      if (matchedIdx === -1) {
        errors.push(this.t("sim_err_wrong_conn", this.getTerminalName(uLine.from), this.getTerminalName(uLine.to)));
      } else {
        const expected = answers[matchedIdx];
        const cmp = this.compareLineWithAnswer(uLine, expected);

        if (cmp === "wrong_dir") {
          errors.push(this.t("sim_err_wrong_dir", this.getTerminalName(uLine.from), this.getTerminalName(uLine.to)));
        } else if (cmp !== "ok") {
          errors.push(this.t("sim_err_wrong_type", this.getTerminalName(uLine.from), this.getTerminalName(uLine.to)));
        } else {
          matchedAnswers.add(matchedIdx);
          correctCount++;
        }
      }
    });

    const missingCount = answers.length - matchedAnswers.size;
    if (missingCount > 0) {
      errors.push(this.t("sim_err_missing", missingCount));
    }

    const success = (correctCount === answers.length && userLines.length === answers.length);

    const result = {
      success,
      totalAnswers: answers.length,
      userTotal: userLines.length,
      correctCount,
      missingCount,
      errors
    };

    this.lastValidation = result;
    this.renderLines();

    if (window.DidakSimTracker && this.currentModuleKey) {
      const pct = answers.length > 0 ? Math.round((correctCount / answers.length) * 100) : 0;
      window.DidakSimTracker.finish(this.currentModuleKey, {
        runMode: "practice",
        completionStatus: success ? "completed" : "failed_validation",
        scorePct: pct,
        xpAwarded: success ? 80 : 15,
        metrics: {
          correctCount,
          totalAnswers: answers.length,
          userTotal: userLines.length,
          missingCount,
          errorsCount: errors.length
        }
      });
      window.DidakSimTracker.start(this.currentModuleKey, { runMode: "practice" });
    }

    if (success) {
      sounds.playSuccess();
      this.onStatusChange({
        state: "success",
        message: this.t("sim_status_success"),
        details: result
      });
    } else {
      sounds.playError();
      this.onStatusChange({
        state: "error",
        message: this.t("sim_status_fail", correctCount, answers.length),
        details: result
      });
    }

    return result;
  }

  getTerminalName(pinId) {
    for (const dev of this.config.devices) {
      const pin = dev.terminals.find(t => t.id === pinId);
      if (pin) {
        const dText = window.I18N ? window.I18N.getDeviceText(this.moduleKey, dev.id, dev) : dev;
        const tText = window.I18N ? window.I18N.getTerminalText(this.moduleKey, dev.id, pin.id, pin) : pin;
        return `${dText.name} [${tText.name || tText.label}]`;
      }
    }
    return pinId;
  }

  getTerminalPosition(pinId) {
    for (const dev of this.config.devices) {
      const pin = dev.terminals.find(t => t.id === pinId);
      if (pin) {
        return {
          x: dev.x + pin.relX,
          y: dev.y + pin.relY,
          device: dev,
          pin
        };
      }
    }
    return null;
  }

  onPinClick(pinId) {
    sounds.playClick();
    if (this.isShowingSolution) {
      this.isShowingSolution = false;
      this.renderLines();
    }
    if (this.isDeleteMode) {
      // Eliminar cables asociados a este terminal
      const toRemove = this.lines.filter(l => l.from === pinId || l.to === pinId);
      if (toRemove.length > 0) {
        toRemove.forEach(l => {
          this.history.push({ action: "remove", line: l });
        });
        this.lines = this.lines.filter(l => l.from !== pinId && l.to !== pinId);
        sounds.playDisconnect();
        this.lastValidation = null;
        this.renderLines();
        this.onStatusChange({ state: "ready", message: this.t("sim_status_removed_pin", this.getTerminalName(pinId)) });
      }
      return;
    }

    if (!this.selectedPin) {
      this.selectedPin = pinId;
      this.highlightPin(pinId, true);
      this.onStatusChange({ state: "ready", message: this.t("sim_status_start_pin", this.getTerminalName(pinId)) });
    } else {
      if (this.selectedPin === pinId) {
        // Deseleccionar el mismo punto
        this.highlightPin(this.selectedPin, false);
        this.selectedPin = null;
        this.onStatusChange({ state: "ready", message: this.t("sim_status_cancel_pin") });
        return;
      }

      // Crear cable entre selectedPin y pinId
      const p1 = this.selectedPin;
      const p2 = pinId;
      this.highlightPin(this.selectedPin, false);
      this.selectedPin = null;

      // Verificar si ya existe este cable
      const exists = this.lines.some(l => (l.from === p1 && l.to === p2) || (l.from === p2 && l.to === p1));
      if (exists) {
        this.onStatusChange({ state: "warning", message: this.t("sim_status_exists") });
        return;
      }

      const newLine = {
        id: `line_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        from: p1,
        to: p2,
        cableId: this.selectedCable ? this.selectedCable.id : null,
        color: this.selectedCable ? this.selectedCable.color : "#e63946",
        type: this.selectedCable ? this.selectedCable.type : "Line",
        lineWidth: this.selectedCable ? this.selectedCable.lineWidth : 4
      };

      this.lines.push(newLine);
      this.history.push({ action: "add", line: newLine });
      this.lastValidation = null;
      sounds.playConnect();
      this.renderLines();
      if (this.isGuidedMode) {
        this.updateGuidedHighlight(true);
      } else {
        this.onStatusChange({ state: "ready", message: this.t("sim_status_connected", this.getTerminalName(p1), this.getTerminalName(p2)) });
      }
    }
  }

  highlightPin(pinId, active) {
    const el = document.getElementById(`pin_circle_${pinId}`);
    if (el) {
      if (active) {
        el.classList.add("pin-active");
      } else {
        el.classList.remove("pin-active");
      }
    }
  }

  render() {
    const w = this.config.canvasWidth;
    const h = this.config.canvasHeight;
    const isV2 = this.isPanoramicV2();
    const bg = this.config.background || {};
    const gridSize = bg.gridSize || 32;
    const canvasColor = bg.canvasColor || "#0B111E";
    const gridColor = bg.gridColor || "#162238";

    const v2Defs = isV2
      ? `
              <pattern id="bev_v2_grid_pat" width="${gridSize}" height="${gridSize}" patternUnits="userSpaceOnUse">
                <rect width="${gridSize}" height="${gridSize}" fill="${canvasColor}" />
                <path d="M ${gridSize} 0 L 0 0 0 ${gridSize}" fill="none" stroke="${gridColor}" stroke-width="1" />
              </pattern>
              <filter id="cable_glow_v2" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>`
      : "";

    const layersMarkup = isV2
      ? `
            <g id="layer_grid"></g>
            <g id="layer_backdrop"></g>
            <g id="layer_zones"></g>
            <g id="layer_devices"></g>
            <g id="layer_cables"></g>
            <g id="layer_pins"></g>`
      : `
            <rect width="100%" height="100%" fill="transparent" />
            <g id="layer_grid"></g>
            <g id="layer_cables"></g>
            <g id="layer_devices"></g>
            <g id="layer_pins"></g>`;

    this.container.innerHTML = `
      <div class="sim-wrapper">
        <div class="sim-canvas-container" id="canvas_box">
          <svg id="sim_svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            <defs>
              <!-- Marcadores de Flechas para Conexiones de Señal y Potencia -->
              <marker id="arrow_right" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d2a3a" />
              </marker>
              <marker id="arrow_left" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 10 1 L 0 5 L 10 9 z" fill="#1d2a3a" />
              </marker>
              <marker id="arrow_right_green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2ec4b6" />
              </marker>
              <marker id="arrow_left_green" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 10 1 L 0 5 L 10 9 z" fill="#2ec4b6" />
              </marker>
              <!-- Filtro de sombra elegante -->
              <filter id="box_shadow" x="-5%" y="-5%" width="115%" height="120%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000000" flood-opacity="0.35" />
              </filter>${v2Defs}
            </defs>${layersMarkup}
          </svg>
        </div>
      </div>
    `;

    if (isV2) {
      this.renderBackdropAndZones();
    }
    this.renderDevices();
    this.renderLines();
    this.updateControlsUI();
  }

  renderBackdropAndZones() {
    if (!this.isPanoramicV2()) return;
    const svgNS = "http://www.w3.org/2000/svg";
    const gridLayer = document.getElementById("layer_grid");
    const backdropLayer = document.getElementById("layer_backdrop");
    const zonesLayer = document.getElementById("layer_zones");

    if (gridLayer) {
      gridLayer.innerHTML = "";
      const bgRect = document.createElementNS(svgNS, "rect");
      bgRect.setAttribute("width", String(this.config.canvasWidth));
      bgRect.setAttribute("height", String(this.config.canvasHeight));
      bgRect.setAttribute("fill", "url(#bev_v2_grid_pat)");
      gridLayer.appendChild(bgRect);
    }

    if (backdropLayer) {
      backdropLayer.innerHTML = "";
      const bd = this.config.backdrop;
      if (bd && bd.image) {
        const img = document.createElementNS(svgNS, "image");
        img.setAttribute("href", bd.image);
        img.setAttribute("x", String(bd.x));
        img.setAttribute("y", String(bd.y));
        img.setAttribute("width", String(bd.width));
        img.setAttribute("height", String(bd.height));
        img.setAttribute("opacity", String(bd.opacity != null ? bd.opacity : 0.9));
        img.setAttribute("preserveAspectRatio", "xMidYMid meet");
        img.setAttribute("pointer-events", "none");
        if (bd.fallbackImage) {
          img.addEventListener("error", function onBdErr() {
            if (img.getAttribute("href") !== bd.fallbackImage) {
              img.setAttribute("href", bd.fallbackImage);
            }
            img.removeEventListener("error", onBdErr);
          });
        }
        backdropLayer.appendChild(img);
      }
    }

    if (zonesLayer) {
      zonesLayer.innerHTML = "";
      (this.config.zones || []).forEach(z => {
        const rect = document.createElementNS(svgNS, "rect");
        rect.setAttribute("x", String(z.x));
        rect.setAttribute("y", String(z.y));
        rect.setAttribute("width", String(z.width));
        rect.setAttribute("height", String(z.height));
        rect.setAttribute("rx", String(z.rx || 16));
        rect.setAttribute("fill", z.fill || "rgba(56, 189, 248, 0.06)");
        rect.setAttribute("stroke", z.stroke || "#38BDF8");
        rect.setAttribute("stroke-width", "2");
        zonesLayer.appendChild(rect);

        const drawTab = (labelObj, anchorX, alignLeft) => {
          const textStr = this.pickLang(labelObj);
          if (!textStr) return;
          const approxW = Math.max(180, textStr.length * 10.2 + 34);
          const tabH = 30;
          const tabX = alignLeft ? anchorX : anchorX - approxW / 2;
          const tabY = z.y - tabH / 2;

          const pill = document.createElementNS(svgNS, "rect");
          pill.setAttribute("x", String(tabX));
          pill.setAttribute("y", String(tabY));
          pill.setAttribute("width", String(approxW));
          pill.setAttribute("height", String(tabH));
          pill.setAttribute("rx", "9");
          pill.setAttribute("fill", "#0B111E");
          pill.setAttribute("stroke", z.stroke || "#38BDF8");
          pill.setAttribute("stroke-width", "2");
          zonesLayer.appendChild(pill);

          const txt = document.createElementNS(svgNS, "text");
          txt.setAttribute("x", String(tabX + approxW / 2));
          txt.setAttribute("y", String(tabY + 20));
          txt.setAttribute("text-anchor", "middle");
          txt.setAttribute("class", "zone-tab-text");
          txt.textContent = textStr;
          zonesLayer.appendChild(txt);
        };

        if (z.tabLeft) drawTab(z.tabLeft, z.x + 18, true);
        if (z.tabCenter) drawTab(z.tabCenter, z.x + z.width / 2, false);
      });

      (this.config.flowArrows || []).forEach(arr => {
        const color = arr.color || "#FF7A00";
        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", String(arr.x1));
        line.setAttribute("y1", String(arr.y1));
        line.setAttribute("x2", String(arr.x2));
        line.setAttribute("y2", String(arr.y2));
        line.setAttribute("stroke", color);
        line.setAttribute("stroke-width", "3");
        line.setAttribute("stroke-linecap", "round");
        zonesLayer.appendChild(line);

        const angle = Math.atan2(arr.y2 - arr.y1, arr.x2 - arr.x1);
        const sz = 7;
        const p1x = arr.x2;
        const p1y = arr.y2;
        const p2x = arr.x2 - sz * Math.cos(angle - Math.PI / 6);
        const p2y = arr.y2 - sz * Math.sin(angle - Math.PI / 6);
        const p3x = arr.x2 - sz * Math.cos(angle + Math.PI / 6);
        const p3y = arr.y2 - sz * Math.sin(angle + Math.PI / 6);
        const head = document.createElementNS(svgNS, "polygon");
        head.setAttribute("points", `${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}`);
        head.setAttribute("fill", color);
        zonesLayer.appendChild(head);
      });
    }
  }

  renderDevices() {
    const devicesLayer = document.getElementById("layer_devices");
    const pinsLayer = document.getElementById("layer_pins");
    if (!devicesLayer || !pinsLayer) return;
    devicesLayer.innerHTML = "";
    pinsLayer.innerHTML = "";
    const isV2 = this.isPanoramicV2();
    const svgNS = "http://www.w3.org/2000/svg";

    this.config.devices.forEach(dev => {
      // Grupo de dispositivo
      const gDev = document.createElementNS(svgNS, "g");
      gDev.setAttribute("class", isV2 ? "device-group device-card--v2" : "device-group");
      gDev.setAttribute("transform", `translate(${dev.x}, ${dev.y})`);

      // Rectángulo de fondo
      const rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("width", dev.width);
      rect.setAttribute("height", dev.height);
      rect.setAttribute("rx", isV2 ? "12" : "8");
      rect.setAttribute("class", isV2 ? "device-rect device-rect--v2" : "device-rect");
      rect.setAttribute("filter", "url(#box_shadow)");
      gDev.appendChild(rect);

      // Si tiene imagen, colocarla
      if (dev.image) {
        const img = document.createElementNS(svgNS, "image");
        img.setAttribute("href", dev.image);
        if (isV2) {
          img.setAttribute("x", "14");
          img.setAttribute("y", "38");
          img.setAttribute("width", String(Math.max(40, dev.width - 28)));
          img.setAttribute("height", String(Math.max(60, dev.height - 118)));
        } else {
          img.setAttribute("x", "5");
          img.setAttribute("y", "5");
          img.setAttribute("width", dev.width - 10);
          img.setAttribute("height", dev.height - 10);
        }
        img.setAttribute("preserveAspectRatio", "xMidYMid meet");
        if (dev.fallbackImage) {
          img.addEventListener("error", function onDevImgErr() {
            if (img.getAttribute("href") !== dev.fallbackImage) {
              img.setAttribute("href", dev.fallbackImage);
            }
            img.removeEventListener("error", onDevImgErr);
          });
        }
        gDev.appendChild(img);
      }

      // Etiqueta del dispositivo
      const dText = window.I18N ? window.I18N.getDeviceText(this.moduleKey, dev.id, dev) : dev;
      const text = document.createElementNS(svgNS, "text");
      text.setAttribute("x", dev.width / 2);
      text.setAttribute("y", isV2 ? 25 : (dev.image ? dev.height + 18 : dev.height / 2 + 5));
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("class", isV2 ? "device-title device-title--v2" : "device-title");
      text.textContent = dText.name;
      gDev.appendChild(text);

      // Botón o clic de información técnica
      gDev.addEventListener("click", (e) => {
        if (!e.target.classList.contains("pin-circle")) {
          this.onInfoClick(dev);
        }
      });

      devicesLayer.appendChild(gDev);

      // Renderizar terminales (pins)
      dev.terminals.forEach(pin => {
        const pinX = dev.x + pin.relX;
        const pinY = dev.y + pin.relY;

        const gPin = document.createElementNS(svgNS, "g");
        gPin.setAttribute("class", "pin-group");
        gPin.setAttribute("transform", `translate(${pinX}, ${pinY})`);

        // Círculo interactivo externo (área de clic amplia)
        const hit = document.createElementNS(svgNS, "circle");
        hit.setAttribute("r", isV2 ? "18" : "16");
        hit.setAttribute("fill", "transparent");
        hit.setAttribute("class", "pin-hit-area");
        gPin.appendChild(hit);

        // Círculo visual
        const circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("r", isV2 ? "9.5" : "8");
        circle.setAttribute("class", isV2 ? "pin-circle pin-circle--v2" : "pin-circle");
        circle.setAttribute("id", `pin_circle_${pin.id}`);
        if (isV2) {
          circle.setAttribute("stroke", pin.pinColor || "#38BDF8");
        }
        gPin.appendChild(circle);

        if (isV2) {
          const dot = document.createElementNS(svgNS, "circle");
          dot.setAttribute("r", "3.5");
          dot.setAttribute("fill", pin.pinColor || "#F8FAFC");
          dot.setAttribute("class", "pin-dot--v2");
          gPin.appendChild(dot);
        }

        // Texto o etiqueta del terminal
        const tText = window.I18N ? window.I18N.getTerminalText(this.moduleKey, dev.id, pin.id, pin) : pin;
        if (tText.label) {
          const pText = document.createElementNS(svgNS, "text");
          pText.setAttribute("class", isV2 ? "pin-label pin-label--v2" : "pin-label");
          if (isV2) {
            pText.setAttribute("x", "0");
            pText.setAttribute("y", pin.relY < 150 ? "-15" : "22");
            pText.setAttribute("text-anchor", "middle");
          } else {
            const offsetX = pin.relX === 0 ? -12 : (pin.relX >= dev.width ? 12 : 0);
            const offsetY = pin.relY === 0 ? -12 : (pin.relY >= dev.height ? 16 : -10);
            pText.setAttribute("x", offsetX);
            pText.setAttribute("y", offsetY);
            pText.setAttribute("text-anchor", offsetX < 0 ? "end" : (offsetX > 0 ? "start" : "middle"));
          }
          pText.textContent = tText.label;
          gPin.appendChild(pText);
        }

        gPin.addEventListener("click", (e) => {
          e.stopPropagation();
          this.onPinClick(pin.id);
        });

        pinsLayer.appendChild(gPin);
      });
    });

    if (this.isGuidedMode) {
      this.updateGuidedHighlight(false);
    }
  }

  renderLines() {
    const cablesLayer = document.getElementById("layer_cables");
    if (!cablesLayer) return;
    cablesLayer.innerHTML = "";

    const linesToDraw = this.isShowingSolution ? this.config.answers : this.lines;

    linesToDraw.forEach((line, index) => {
      const p1 = this.getTerminalPosition(line.from);
      const p2 = this.getTerminalPosition(line.to);
      if (!p1 || !p2) return;

      const isV2 = this.isPanoramicV2();
      const pathData = isV2 ? this.calculateSmoothPath(p1, p2) : this.calculateOrthogonalPath(p1, p2);
      const isCorrect = this.isShowingSolution || (this.lastValidation && this.isLineCorrect(line));
      const isFailed = !this.isShowingSolution && this.lastValidation && !this.isLineCorrect(line);

      const gLine = document.createElementNS("http://www.w3.org/2000/svg", "g");
      gLine.setAttribute("class", `cable-group ${this.isDeleteMode ? 'delete-target' : ''}`);

      let strokeColor = line.color;
      if (this.lastValidation && !this.isShowingSolution) {
        strokeColor = isCorrect ? "#2ec4b6" : "#e63946";
      }

      if (line.type === "DLine") {
        // Doble línea mecánica
        const pA = this.createPath(pathData, strokeColor, 5, "round", 4);
        const pB = this.createPath(pathData, "#ffffff", 2, "round", 0);
        gLine.appendChild(pA);
        gLine.appendChild(pB);
      } else {
        // Línea normal o con flechas
        const p = this.createPath(pathData, strokeColor, line.lineWidth || 4, "round");
        if (isV2) p.classList.add("cable-v2");
        
        // Flechas según tipo
        if (line.type === "RSArrow" || line.type === "RDArrow") {
          p.setAttribute("marker-end", isCorrect ? "url(#arrow_right_green)" : "url(#arrow_right)");
        } else if (line.type === "LSArrow" || line.type === "LDArrow") {
          p.setAttribute("marker-start", isCorrect ? "url(#arrow_left_green)" : "url(#arrow_left)");
        } else if (line.type === "LRSArrow" || line.type === "LRDArrow") {
          p.setAttribute("marker-end", isCorrect ? "url(#arrow_right_green)" : "url(#arrow_right)");
          p.setAttribute("marker-start", isCorrect ? "url(#arrow_left_green)" : "url(#arrow_left)");
        }

        if (isCorrect && !this.isShowingSolution) {
          p.classList.add("cable-animated");
        }

        gLine.appendChild(p);
      }

      // Zona transparente de clic para eliminar fácil en modo borrado
      const hitPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      hitPath.setAttribute("d", pathData);
      hitPath.setAttribute("fill", "none");
      hitPath.setAttribute("stroke", "transparent");
      hitPath.setAttribute("stroke-width", "20");
      hitPath.setAttribute("class", "cable-hit-area");
      hitPath.addEventListener("click", () => {
        if (this.isDeleteMode && !this.isShowingSolution) {
          this.lines = this.lines.filter(l => l.id !== line.id);
          this.history.push({ action: "remove", line });
          sounds.playDisconnect();
          this.lastValidation = null;
          this.renderLines();
          this.onStatusChange({ state: "ready", message: this.t("sim_status_line_removed") });
        }
      });
      gLine.appendChild(hitPath);

      cablesLayer.appendChild(gLine);
    });
  }

  isLineCorrect(uLine) {
    const answers = this.config.answers;
    return answers.some(ans => {
      const matchTerm = (uLine.from === ans.from && uLine.to === ans.to) ||
                        (uLine.from === ans.to && uLine.to === ans.from);
      if (!matchTerm) return false;
      return this.compareLineWithAnswer(uLine, ans) === "ok";
    });
  }

  createPath(d, color, width, cap = "round", offset = 0) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", color);
    path.setAttribute("stroke-width", width);
    path.setAttribute("stroke-linecap", cap);
    path.setAttribute("stroke-linejoin", "round");
    return path;
  }

  calculateSmoothPath(p1, p2) {
    const x1 = p1.x;
    const y1 = p1.y;
    const x2 = p2.x;
    const y2 = p2.y;
    const dx = x2 - x1;
    const dy = y2 - y1;
    if (Math.abs(dx) < 16 || Math.abs(dy) < 16) {
      const bend = Math.abs(dy) < 16 ? Math.min(48, Math.max(20, Math.abs(dx) * 0.14)) : 0;
      if (bend > 0) {
        const dir = y1 > 540 ? -1 : 1;
        return `M ${x1} ${y1} C ${x1 + dx * 0.25} ${y1 + dir * bend}, ${x2 - dx * 0.25} ${y2 + dir * bend}, ${x2} ${y2}`;
      }
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    const cx1 = x1 + dx * 0.45;
    const cy1 = y1;
    const cx2 = x2 - dx * 0.45;
    const cy2 = y2;
    return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  }

  calculateOrthogonalPath(p1, p2) {
    const x1 = p1.x;
    const y1 = p1.y;
    const x2 = p2.x;
    const y2 = p2.y;

    // Si están alineados horizontal o verticalmente
    if (Math.abs(x1 - x2) < 12) {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    if (Math.abs(y1 - y2) < 12) {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }

    // Ruta en codo (Manhattan con redondeo suave)
    const midX = x1 + (x2 - x1) / 2;
    return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
  }

  updateControlsUI() {
    // Actualizar botones de cables
    document.querySelectorAll(".cable-select-btn").forEach(btn => {
      const id = btn.getAttribute("data-cable-id");
      if (!this.isDeleteMode && this.selectedCable && this.selectedCable.id === id) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    const delBtn = document.getElementById("btn_delete_mode");
    if (delBtn) {
      if (this.isDeleteMode) {
        delBtn.classList.add("active-danger");
      } else {
        delBtn.classList.remove("active-danger");
      }
    }

    const guidedBtn = document.getElementById("btn_guided_mode");
    if (guidedBtn) {
      guidedBtn.classList.toggle("is-active", Boolean(this.isGuidedMode));
      guidedBtn.textContent = this.t(this.isGuidedMode ? "sim_btn_guided_active" : "sim_btn_guided");
    }
  }
}
