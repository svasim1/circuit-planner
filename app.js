const componentInfo = {
  battery: {
    name: "Battery",
    icon: "BAT",
    description: "1.5V power source.",
    connectable: true,
    terminals: ["positive", "negative"],
    type: "source",
    voltage: 1.5,
    unlockLevel: 1,
  },
  voltageSource: {
    name: "Voltage Source",
    icon: "V",
    description: "Adjustable 1–240V source.",
    connectable: true,
    terminals: ["positive", "negative"],
    type: "source",
    voltage: 12,
    unlockLevel: 3,
  },
  led: {
    name: "Lamp",
    icon: "LAMP",
    description: "Lights when current flows.",
    connectable: true,
    terminals: ["anode", "cathode"],
    type: "led",
    resistance: 50,
    active: false,
    unlockLevel: 1,
  },
  switch: {
    name: "Switch",
    icon: "SW",
    description: "Opens or closes the circuit.",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "switch",
    closed: false,
    unlockLevel: 2,
  },
  resistor10: {
    name: "Resistor 10Ω",
    icon: "R10",
    description: "Limits current (10Ω).",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "resistor",
    resistance: 10,
    unlockLevel: 3,
  },
  resistor100: {
    name: "Resistor 100Ω",
    icon: "R100",
    description: "Limits current (100Ω).",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "resistor",
    resistance: 100,
    unlockLevel: 3,
  },
  resistor1k: {
    name: "Resistor 1kΩ",
    icon: "R1k",
    description: "Limits current (1000Ω).",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "resistor",
    resistance: 1000,
    unlockLevel: 3,
  },
  ammeter: {
    name: "Ammeter",
    icon: "A",
    description: "Measures current in amps.",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "ammeter",
    reading: 0,
    unlockLevel: 3,
  },
  voltmeter: {
    name: "Voltmeter",
    icon: "V",
    description: "Measures voltage between two points.",
    connectable: true,
    terminals: ["positive", "negative"],
    type: "voltmeter",
    reading: 0,
    unlockLevel: 3,
  },
  fuse: {
    name: "Fuse 10A",
    icon: "FUSE",
    description: "Breaks the circuit if current exceeds 10A.",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "fuse",
    maxCurrent: 10,
    blown: false,
    unlockLevel: 5,
  },
  motor: {
    name: "Motor",
    icon: "MOTOR",
    description: "Turns when powered.",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "motor",
    resistance: 20,
    active: false,
    unlockLevel: 4,
  },
  coil: {
    name: "Coil",
    icon: "COIL",
    description: "Electromagnet coil.",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "coil",
    resistance: 30,
    unlockLevel: 4,
  },
  motionSensor: {
    name: "Motion Sensor",
    icon: "SENSOR",
    description: "Closed when hovered.",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "motionSensor",
    triggered: false,
    unlockLevel: 5,
  },
  timer: {
    name: "Timer",
    icon: "TIMER",
    description: "Counts time when circuit is closed.",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "timer",
    time: 0,
    unlockLevel: 5,
  },
  textInput: {
    name: "Text Input",
    icon: "IN",
    description: "Input value for signal circuits.",
    connectable: true,
    terminals: ["out", "gnd"],
    type: "textInput",
    value: "",
    unlockLevel: 5,
  },
  textOutput: {
    name: "Text Output",
    icon: "OUT",
    description: "Shows the input value in the same circuit.",
    connectable: true,
    terminals: ["in", "gnd"],
    type: "textOutput",
    value: "",
    unlockLevel: 5,
  },
  andGate: {
    name: "AND Gate",
    icon: "AND",
    description: "Outputs 1 if both inputs are 1.",
    connectable: true,
    terminals: ["in1", "in2", "out"],
    type: "logic",
    unlockLevel: 5,
  },
  orGate: {
    name: "OR Gate",
    icon: "OR",
    description: "Outputs 1 if any input is 1.",
    connectable: true,
    terminals: ["in1", "in2", "out"],
    type: "logic",
    unlockLevel: 5,
  },
  notGate: {
    name: "NOT Gate",
    icon: "NOT",
    description: "Inverts the input.",
    connectable: true,
    terminals: ["in", "out"],
    type: "logic",
    unlockLevel: 5,
  },
};

const missions = [
  {
    level: 1,
    title: "The Pioneer",
    goal: "Create light: build a closed circuit with a battery and a lamp.",
  },
  {
    level: 2,
    title: "The Controller",
    goal: "Save energy: add a switch to turn the lamp on and off.",
  },
  {
    level: 3,
    title: "The Architect",
    goal: "Dim the light: use resistors in series or parallel.",
  },
  {
    level: 4,
    title: "The Innovator",
    goal: "Create motion: power a motor or coil.",
  },
  {
    level: 5,
    title: "The System Builder",
    goal: "Secure the system: use a fuse or sensor to prevent overload.",
  },
];

const STORAGE_KEY = "circuitPlannerState";

class CircuitPlanner {
  constructor() {
    this.canvas = document.getElementById("canvas");
    this.components = [];
    this.wires = [];
    this.selectedComponent = null;
    this.draggingWireFrom = null;
    this.tempWireLine = null;
    this.infoPanel = document.getElementById("info-text");
    this.statusPanel = document.getElementById("status-text");
    this.levelBadge = document.getElementById("level-value");
    this.missionTitle = document.getElementById("mission-title");
    this.missionGoal = document.getElementById("mission-goal");
    this.wireFlows = new Map();
    this.animationId = null;
    this.lastTick = performance.now();
    this.level = 1;

    this.init();
  }

  init() {
    this.createConnectionsLayer();
    this.loadState();
    this.setupDragAndDrop();
    this.setupCanvasEvents();
    this.setupButtons();
    this.renderToolbox();
    this.updateMissionUI();
    this.startAnimation();
    this.simulateCircuit();
  }

  createConnectionsLayer() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("connections-layer");
    this.canvas.appendChild(svg);
    this.connectionsLayer = svg;
  }

  setupDragAndDrop() {
    this.canvas.addEventListener("dragover", (e) => e.preventDefault());
    this.canvas.addEventListener("drop", (e) => this.handleCanvasDrop(e));
  }

  renderToolbox() {
    const list = document.querySelector(".components-list");
    list.innerHTML = "";

    Object.entries(componentInfo).forEach(([key, info]) => {
      const isUnlocked = info.unlockLevel <= this.level;
      const item = document.createElement("div");
      item.className = `component${isUnlocked ? "" : " locked"}`;
      item.setAttribute("draggable", isUnlocked ? "true" : "false");
      item.dataset.type = key;

      item.innerHTML = `
        <div class="component-icon">${info.icon}</div>
        <p>${info.name}</p>
      `;

      if (isUnlocked) {
        item.addEventListener("dragstart", (e) =>
          this.handleComponentDragStart(e),
        );
      } else {
        item.title = `Unlocks at level ${info.unlockLevel}`;
      }

      list.appendChild(item);
    });
  }

  handleComponentDragStart(e) {
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData(
      "componentType",
      e.target.closest(".component").dataset.type,
    );
  }

  handleCanvasDrop(e) {
    e.preventDefault();
    const type = e.dataTransfer.getData("componentType");
    if (!type) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.addComponent(type, x, y);
  }

  addComponent(type, x, y) {
    const info = componentInfo[type];
    const component = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      type,
      x: Math.max(0, x - 30),
      y: Math.max(0, y - 30),
      ...JSON.parse(JSON.stringify(info)),
    };

    this.components.push(component);
    this.renderComponent(component);
    this.canvas.classList.add("has-items");
    this.saveState();
    this.simulateCircuit();
  }

  renderComponent(component) {
    const el = document.createElement("div");
    el.className = "placed-component";
    el.id = `component-${component.id}`;
    el.style.left = `${component.x}px`;
    el.style.top = `${component.y}px`;
    el.innerHTML = `
      <div class="component-icon">${component.icon}</div>
      <div class="component-label">${component.name}</div>
      <button class="delete-btn">X</button>
    `;

    if (component.type === "switch") {
      el.addEventListener("click", (e) => {
        if (!e.target.closest(".delete-btn")) {
          component.closed = !component.closed;
          el.classList.toggle("active", component.closed);
          this.simulateCircuit();
          this.saveState();
        }
      });
    }

    if (component.type === "fuse") {
      el.addEventListener("click", (e) => {
        if (!e.target.closest(".delete-btn") && component.blown) {
          component.blown = false;
          el.classList.remove("blown");
          this.simulateCircuit();
          this.saveState();
        }
      });
    }

    if (component.type === "motionSensor") {
      el.addEventListener("mouseenter", () => {
        component.triggered = true;
        el.classList.add("active");
        this.simulateCircuit();
      });
      el.addEventListener("mouseleave", () => {
        component.triggered = false;
        el.classList.remove("active");
        this.simulateCircuit();
      });
    }

    if (component.type === "textInput") {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "component-input";
      input.value = component.value || "";
      input.addEventListener("input", () => {
        component.value = input.value;
        this.simulateCircuit();
        this.saveState();
      });
      el.appendChild(input);
    }

    if (component.type === "voltageSource") {
      el.addEventListener("dblclick", () => {
        const value = prompt("Set voltage (1-240V):", component.voltage);
        const number = Number(value);
        if (!Number.isNaN(number)) {
          component.voltage = Math.min(240, Math.max(1, number));
          this.simulateCircuit();
          this.saveState();
        }
      });
    }

    el.addEventListener("mousedown", (e) => {
      if (!e.target.closest(".delete-btn")) {
        this.handleComponentMouseDown(e, component);
      }
    });

    el.addEventListener("click", () => this.selectComponent(component, el));
    el.querySelector(".delete-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      this.deleteComponent(component.id);
    });

    this.canvas.appendChild(el);
    this.addConnectionPoints(component, el);
  }

  addConnectionPoints(component, element) {
    if (!component.connectable) return;

    component.terminals.forEach((terminal, index) => {
      const point = document.createElement("div");
      point.className = "connection-point";
      point.dataset.componentId = component.id;
      point.dataset.terminal = terminal;

      if (component.terminals.length === 2) {
        if (index === 0) {
          point.classList.add("top");
        } else {
          point.classList.add("bottom");
        }
      } else if (component.terminals.length === 3) {
        if (index === 0) {
          point.style.left = "-4px";
          point.style.top = "10px";
        } else if (index === 1) {
          point.style.left = "-4px";
          point.style.bottom = "10px";
        } else {
          point.style.right = "-4px";
          point.style.top = "50%";
          point.style.transform = "translateY(-50%)";
        }
      }

      point.addEventListener("mousedown", (e) => {
        e.stopPropagation();
        this.handleConnectionPointMouseDown(component, terminal, point, e);
      });

      element.appendChild(point);
    });
  }

  handleConnectionPointMouseDown(component, terminal, pointEl, e) {
    this.draggingWireFrom = { component, terminal, pointEl };
    pointEl.classList.add("active");

    const handleMouseMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const fromPoint = this.getTerminalPosition(
        document.getElementById(`component-${component.id}`),
        terminal,
      );

      if (!fromPoint || !this.tempWireLine) {
        this.tempWireLine = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        this.tempWireLine.setAttribute("stroke", "#000");
        this.tempWireLine.setAttribute("stroke-width", "2");
        this.tempWireLine.setAttribute("fill", "none");
        this.connectionsLayer.appendChild(this.tempWireLine);
      }

      const currentX = e.clientX - rect.left;
      const currentY = e.clientY - rect.top;

      if (fromPoint) {
        const d = `M ${fromPoint.x} ${fromPoint.y} L ${currentX} ${currentY}`;
        this.tempWireLine.setAttribute("d", d);
      }
    };

    const handleMouseUp = (e) => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);

      if (this.tempWireLine) {
        this.tempWireLine.remove();
        this.tempWireLine = null;
      }

      pointEl.classList.remove("active");

      const dropTarget = document.elementFromPoint(e.clientX, e.clientY);
      if (dropTarget && dropTarget.classList.contains("connection-point")) {
        const targetComponentId = dropTarget.dataset.componentId;
        const targetTerminal = dropTarget.dataset.terminal;
        const targetComponent = this.components.find(
          (c) => c.id == targetComponentId,
        );

        if (
          targetComponent &&
          !(targetComponent.id === component.id && targetTerminal === terminal)
        ) {
          this.createWire(component, terminal, targetComponent, targetTerminal);
        }
      }

      this.simulateCircuit();
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }

  createWire(fromComponent, fromTerminal, toComponent, toTerminal) {
    this.wires.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      fromComponentId: fromComponent.id,
      fromTerminal,
      toComponentId: toComponent.id,
      toTerminal,
    });
    this.drawWires();
    this.saveState();
    this.simulateCircuit();
  }

  drawWires() {
    this.connectionsLayer.innerHTML = "";
    this.wires.forEach((wire) => {
      const fromComp = this.components.find(
        (c) => c.id === wire.fromComponentId,
      );
      const toComp = this.components.find((c) => c.id === wire.toComponentId);
      if (!fromComp || !toComp) return;

      const fromEl = document.getElementById(`component-${fromComp.id}`);
      const toEl = document.getElementById(`component-${toComp.id}`);
      if (!fromEl || !toEl) return;

      const fromPoint = this.getTerminalPosition(fromEl, wire.fromTerminal);
      const toPoint = this.getTerminalPosition(toEl, wire.toTerminal);
      if (!fromPoint || !toPoint) return;

      const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      const d = `M ${fromPoint.x} ${fromPoint.y} L ${toPoint.x} ${toPoint.y}`;
      line.setAttribute("d", d);
      line.setAttribute("stroke", "#000");
      line.setAttribute("stroke-width", "2");
      line.setAttribute("fill", "none");
      line.setAttribute("data-wire-id", wire.id);
      line.style.strokeDasharray = "6 8";
      line.style.strokeDashoffset = "0";

      line.style.cursor = "pointer";
      line.addEventListener("click", () => this.deleteWire(wire.id));

      this.connectionsLayer.appendChild(line);
    });
  }

  getTerminalPosition(element, terminal) {
    const points = element.querySelectorAll(".connection-point");
    for (const point of points) {
      if (point.dataset.terminal === terminal) {
        const canvasRect = this.canvas.getBoundingClientRect();
        const pointRect = point.getBoundingClientRect();
        return {
          x: pointRect.left - canvasRect.left + 4,
          y: pointRect.top - canvasRect.top + 4,
        };
      }
    }
    return null;
  }

  handleComponentMouseDown(e, component) {
    this.selectedComponent = component;
    const rect = e.target.closest(".placed-component").getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;

    const handleMouseMove = (e) => {
      const canvasRect = this.canvas.getBoundingClientRect();
      let x = e.clientX - canvasRect.left - offsetX;
      let y = e.clientY - canvasRect.top - offsetY;
      x = Math.max(0, Math.min(x, canvasRect.width - 60));
      y = Math.max(0, Math.min(y, canvasRect.height - 60));

      component.x = x;
      component.y = y;

      const el = document.getElementById(`component-${component.id}`);
      if (el) {
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
      }
      this.drawWires();
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      this.simulateCircuit();
      this.saveState();
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }

  selectComponent(component, el) {
    document
      .querySelectorAll(".placed-component")
      .forEach((e) => e.classList.remove("selected"));
    this.selectedComponent = component;
    el.classList.add("selected");
    this.infoPanel.innerHTML = `<strong>${component.name}</strong><br>${component.description}`;
  }

  setupCanvasEvents() {
    this.canvas.addEventListener("click", (e) => {
      if (
        e.target === this.canvas ||
        e.target.classList.contains("canvas-hint")
      ) {
        document
          .querySelectorAll(".placed-component")
          .forEach((el) => el.classList.remove("selected"));
        this.selectedComponent = null;
        this.infoPanel.textContent = "Select a component";
      }
    });
  }

  setupButtons() {
    document.getElementById("clear-btn").addEventListener("click", () => {
      if (confirm("Clear circuit?")) {
        this.clearCircuit();
      }
    });
  }

  deleteComponent(id) {
    this.components = this.components.filter((c) => c.id !== id);
    this.wires = this.wires.filter(
      (w) => w.fromComponentId !== id && w.toComponentId !== id,
    );
    const el = document.getElementById(`component-${id}`);
    if (el) el.remove();
    this.drawWires();
    this.simulateCircuit();
    this.saveState();
    if (this.components.length === 0) {
      this.canvas.classList.remove("has-items");
    }
  }

  deleteWire(wireId) {
    this.wires = this.wires.filter((w) => w.id !== wireId);
    this.drawWires();
    this.simulateCircuit();
    this.saveState();
  }

  clearCircuit() {
    this.components = [];
    this.wires = [];
    const svg = this.connectionsLayer;
    this.canvas.innerHTML = '<p class="canvas-hint">Drag components here</p>';
    this.canvas.appendChild(svg);
    this.canvas.classList.remove("has-items");
    this.infoPanel.textContent = "Select a component";
    this.wireFlows.clear();
    this.drawWires();
    this.saveState();
  }

  simulateCircuit() {
    const now = performance.now();
    const delta = (now - this.lastTick) / 1000;
    this.lastTick = now;

    this.wireFlows.clear();

    // Reset visuals/readings
    this.components.forEach((comp) => {
      const el = document.getElementById(`component-${comp.id}`);
      if (!el) return;
      el.classList.remove("active", "blown");

      if (comp.type === "led" || comp.type === "motor") {
        comp.active = false;
      }

      if (comp.type === "fuse" && !comp.blown) {
        el.classList.remove("blown");
      }

      if (comp.type === "ammeter") {
        comp.reading = 0;
        const label = el.querySelector(".component-label");
        if (label) label.textContent = comp.name;
      }

      if (comp.type === "voltmeter") {
        comp.reading = 0;
        const label = el.querySelector(".component-label");
        if (label) label.textContent = comp.name;
      }

      if (comp.type === "timer") {
        const label = el.querySelector(".component-label");
        if (label) label.textContent = `${comp.time.toFixed(1)}s`;
      }

      if (comp.type === "textOutput") {
        const label = el.querySelector(".component-label");
        if (label) label.textContent = comp.value || "OUT";
      }
    });

    const graph = this.buildGraph();
    const sets = this.findConnectedSets(graph);
    const status = {
      powered: false,
      totalV: 0,
      totalR: 0,
      current: 0,
    };

    let anyFuseBlew = false;

    sets.forEach((set) => {
      const sources = set.components.filter(
        (c) =>
          c.type === "source" &&
          set.nodeSet.has(`${c.id}:positive`) &&
          set.nodeSet.has(`${c.id}:negative`),
      );
      if (sources.length === 0) return;

      const totalV = sources.reduce((sum, s) => sum + (s.voltage || 0), 0);
      const totalR = this.calculateTotalResistance(set.components);
      const current = totalV / Math.max(0.1, totalR);

      status.powered = true;
      status.totalV = Math.max(status.totalV, totalV);
      status.totalR = totalR;
      status.current = Math.max(status.current, current);

      set.components.forEach((comp) => {
        const el = document.getElementById(`component-${comp.id}`);
        if (!el) return;

        if (comp.type === "led" && current > 0.001) {
          comp.active = true;
          el.classList.add("active");
        }

        if (comp.type === "motor" && current > 0.05) {
          comp.active = true;
          el.classList.add("active");
        }

        if (comp.type === "fuse" && current > comp.maxCurrent) {
          comp.blown = true;
          anyFuseBlew = true;
          el.classList.add("blown");
        }

        if (comp.type === "ammeter") {
          comp.reading = current;
          const label = el.querySelector(".component-label");
          if (label) label.textContent = `${current.toFixed(2)}A`;
        }

        if (comp.type === "voltmeter") {
          comp.reading = totalV;
          const label = el.querySelector(".component-label");
          if (label) label.textContent = `${totalV.toFixed(1)}V`;
        }

        if (comp.type === "timer") {
          comp.time += delta;
          const label = el.querySelector(".component-label");
          if (label) label.textContent = `${comp.time.toFixed(1)}s`;
        }
      });

      const textInputs = set.components.filter((c) => c.type === "textInput");
      const value = textInputs.length ? textInputs[0].value : "";
      set.components
        .filter((c) => c.type === "textOutput")
        .forEach((out) => {
          out.value = value;
          const el = document.getElementById(`component-${out.id}`);
          const label = el?.querySelector(".component-label");
          if (label) label.textContent = value || "OUT";
        });

      this.setWireFlowForSet(set, current);
    });

    if (anyFuseBlew) {
      this.simulateCircuit();
      return;
    }

    this.updateStatus(status);
    this.checkMissionCompletion(status);
    this.logCircuit();
  }

  calculateTotalResistance(components) {
    let total = 0.1;
    components.forEach((comp) => {
      if (comp.type === "resistor") total += comp.resistance || 0;
      if (comp.type === "led") total += comp.resistance || 50;
      if (comp.type === "motor") total += comp.resistance || 20;
      if (comp.type === "coil") total += comp.resistance || 30;
      if (comp.type === "ammeter") total += 0.01;
      if (comp.type === "timer") total += 0.01;
      if (comp.type === "switch" && comp.closed) total += 0.01;
      if (comp.type === "fuse" && !comp.blown) total += 0.01;
      if (comp.type === "motionSensor" && comp.triggered) total += 0.01;
    });
    return total;
  }

  setWireFlowForSet(set, current) {
    const nodes = set.nodeSet;
    this.wires.forEach((w) => {
      const a = `${w.fromComponentId}:${w.fromTerminal}`;
      const b = `${w.toComponentId}:${w.toTerminal}`;
      if (nodes.has(a) && nodes.has(b)) {
        this.wireFlows.set(w.id, current);
      }
    });
  }

  updateStatus(status) {
    if (!this.statusPanel) return;
    if (!status.powered) {
      this.statusPanel.textContent = "Circuit is open";
      return;
    }
    this.statusPanel.textContent = `Closed circuit | V=${status.totalV.toFixed(1)}V | I=${status.current.toFixed(2)}A`;
  }

  buildGraph() {
    const adj = new Map();

    const addEdge = (a, b) => {
      if (!adj.has(a)) adj.set(a, new Set());
      if (!adj.has(b)) adj.set(b, new Set());
      adj.get(a).add(b);
      adj.get(b).add(a);
    };

    this.wires.forEach((w) => {
      addEdge(
        `${w.fromComponentId}:${w.fromTerminal}`,
        `${w.toComponentId}:${w.toTerminal}`,
      );
    });

    this.components.forEach((comp) => {
      const t = comp.terminals || [];
      if (t.length < 2) return;

      const isConductive = () => {
        if (
          [
            "resistor",
            "led",
            "motor",
            "coil",
            "ammeter",
            "voltmeter",
            "timer",
          ].includes(comp.type)
        )
          return true;
        if (comp.type === "switch") return comp.closed;
        if (comp.type === "fuse") return !comp.blown;
        if (comp.type === "motionSensor") return comp.triggered;
        if (comp.type === "logic") return true;
        if (comp.type === "textInput" || comp.type === "textOutput")
          return true;
        return false;
      };

      if (!isConductive()) return;

      if (t.length === 2) {
        addEdge(`${comp.id}:${t[0]}`, `${comp.id}:${t[1]}`);
      }

      if (t.length === 3) {
        addEdge(`${comp.id}:${t[0]}`, `${comp.id}:${t[2]}`);
        addEdge(`${comp.id}:${t[1]}`, `${comp.id}:${t[2]}`);
      }
    });

    return adj;
  }

  findConnectedSets(graph) {
    const visited = new Set();
    const sets = [];
    const nodeToComponents = (node) => {
      const [id] = node.split(":");
      return this.components.find((c) => c.id.toString() === id);
    };

    for (const node of graph.keys()) {
      if (visited.has(node)) continue;
      const stack = [node];
      const nodes = new Set();
      const components = new Set();
      while (stack.length) {
        const current = stack.pop();
        if (visited.has(current)) continue;
        visited.add(current);
        nodes.add(current);
        const comp = nodeToComponents(current);
        if (comp) components.add(comp);
        (graph.get(current) || []).forEach((next) => {
          if (!visited.has(next)) stack.push(next);
        });
      }
      sets.push({ nodes, nodeSet: nodes, components: Array.from(components) });
    }
    return sets;
  }

  checkMissionCompletion(status) {
    const currentMission = missions.find((m) => m.level === this.level);
    if (!currentMission) return;

    let completed = false;

    if (this.level === 1) {
      const hasLamp = this.components.some((c) => c.type === "led" && c.active);
      completed = status.powered && hasLamp;
    } else if (this.level === 2) {
      const hasSwitch = this.components.some((c) => c.type === "switch");
      completed = hasSwitch && status.powered;
    } else if (this.level === 3) {
      const hasResistor = this.components.some((c) => c.type === "resistor");
      completed = hasResistor && status.powered;
    } else if (this.level === 4) {
      const hasMotor = this.components.some(
        (c) => c.type === "motor" && c.active,
      );
      completed = hasMotor;
    } else if (this.level === 5) {
      const hasFuse = this.components.some((c) => c.type === "fuse");
      completed = hasFuse && status.powered;
    }

    if (completed) {
      this.level = Math.min(5, this.level + 1);
      this.updateMissionUI();
      this.renderToolbox();
      this.saveState();
    }
  }

  updateMissionUI() {
    const mission =
      missions.find((m) => m.level === this.level) ||
      missions[missions.length - 1];
    if (this.levelBadge) this.levelBadge.textContent = `${this.level}`;
    if (this.missionTitle) this.missionTitle.textContent = mission.title;
    if (this.missionGoal) this.missionGoal.textContent = mission.goal;
  }

  updateComponentsFromState() {
    this.components.forEach((component) => {
      this.renderComponent(component);
    });
    if (this.components.length) this.canvas.classList.add("has-items");
    this.drawWires();
  }

  saveState() {
    const state = {
      level: this.level,
      components: this.components,
      wires: this.wires,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const state = JSON.parse(raw);
      this.level = state.level || 1;
      this.components = (state.components || []).map((saved) => {
        const info = componentInfo[saved.type] || {};
        return { ...JSON.parse(JSON.stringify(info)), ...saved };
      });
      this.wires = state.wires || [];
      this.updateComponentsFromState();
    } catch (error) {
      console.warn("Failed to load saved state", error);
    }
  }

  startAnimation() {
    const animate = () => {
      const paths =
        this.connectionsLayer.querySelectorAll("path[data-wire-id]");
      paths.forEach((p) => {
        const wireId = Number(p.getAttribute("data-wire-id"));
        const current = this.wireFlows.get(wireId) || 0;
        if (current > 0) {
          p.style.stroke = "#0077cc";
          p.style.strokeWidth = "3";
          const currentOffset = parseFloat(p.style.strokeDashoffset || "0");
          p.style.strokeDashoffset = `${currentOffset - 2}`;
        } else {
          p.style.stroke = "#000";
          p.style.strokeWidth = "2";
        }
      });

      this.animationId = requestAnimationFrame(animate);
    };

    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.animationId = requestAnimationFrame(animate);
  }

  logCircuit() {
    console.log("=== Circuit State ===");
    console.log(
      "Components:",
      this.components.map((c) => ({
        id: c.id,
        type: c.type,
        name: c.name,
        voltage: c.voltage,
        resistance: c.resistance,
        closed: c.closed,
        blown: c.blown,
      })),
    );
    console.log(
      "Wires:",
      this.wires.map((w) => ({
        id: w.id,
        from: `${w.fromComponentId}:${w.fromTerminal}`,
        to: `${w.toComponentId}:${w.toTerminal}`,
      })),
    );
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new CircuitPlanner();
});
