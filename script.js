const componentInfo = {
    battery: {
        name: 'Battery',
        icon: '+',
        description: 'A battery provides electrical power to the circuit.',
        connectable: true,
        terminals: ['positive', 'negative']
    },
    resistor: {
        name: 'Resistor',
        icon: 'R',
        description: 'A resistor limits the flow of electric current.',
        connectable: true,
        terminals: ['terminal1', 'terminal2']
    },
    led: {
        name: 'LED',
        icon: 'L',
        description: 'An LED emits light when current flows through it.',
        connectable: true,
        terminals: ['anode', 'cathode']
    },
    switch: {
        name: 'Switch',
        icon: 'S',
        description: 'A switch opens or closes the circuit path.',
        connectable: true,
        terminals: ['terminal1', 'terminal2']
    },
    capacitor: {
        name: 'Capacitor',
        icon: 'C',
        description: 'A capacitor stores electrical energy.',
        connectable: true,
        terminals: ['plate1', 'plate2']
    }
};

class CircuitPlanner {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.components = [];
        this.wires = [];
        this.selectedComponent = null;
        this.draggingWireFrom = null;
        this.tempWireLine = null;
        this.infoPanel = document.getElementById('info-text');
        this.init();
    }

    init() {
        this.setupDragAndDrop();
        this.setupCanvasEvents();
        this.setupButtons();
        this.createConnectionsLayer();
    }

    createConnectionsLayer() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.classList.add('connections-layer');
        this.canvas.appendChild(svg);
        this.connectionsLayer = svg;
    }

    setupDragAndDrop() {
        document.querySelectorAll('.component').forEach(el => {
            el.addEventListener('dragstart', (e) => this.handleComponentDragStart(e));
        });
        this.canvas.addEventListener('dragover', (e) => e.preventDefault());
        this.canvas.addEventListener('drop', (e) => this.handleCanvasDrop(e));
    }

    handleComponentDragStart(e) {
        e.dataTransfer.effectAllowed = 'copy';
        e.dataTransfer.setData('componentType', e.target.closest('.component').dataset.type);
    }

    handleCanvasDrop(e) {
        e.preventDefault();
        const type = e.dataTransfer.getData('componentType');
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.addComponent(type, x, y);
    }

    addComponent(type, x, y) {
        const info = componentInfo[type];
        const component = {
            id: Date.now(),
            type: type,
            x: Math.max(0, x - 30),
            y: Math.max(0, y - 30),
            ...info
        };
        this.components.push(component);
        this.renderComponent(component);
        this.canvas.classList.add('has-items');
    }

    renderComponent(component) {
        const el = document.createElement('div');
        el.className = 'placed-component';
        el.id = `component-${component.id}`;
        el.style.left = component.x + 'px';
        el.style.top = component.y + 'px';
        el.innerHTML = `
            <div class="component-icon">${component.icon}</div>
            <div class="component-label">${component.name}</div>
            <button class="delete-btn">X</button>
        `;

        el.addEventListener('mousedown', (e) => {
            if (!e.target.closest('.delete-btn')) {
                this.handleComponentMouseDown(e, component);
            }
        });

        el.addEventListener('click', () => this.selectComponent(component, el));
        el.querySelector('.delete-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteComponent(component.id);
        });

        this.canvas.appendChild(el);
        this.addConnectionPoints(component, el);
    }

    addConnectionPoints(component, element) {
        if (!component.connectable) return;
        component.terminals.forEach((terminal, index) => {
            const point = document.createElement('div');
            point.className = 'connection-point';
            point.dataset.componentId = component.id;
            point.dataset.terminal = terminal;
            
            if (index === 0) {
                point.classList.add('top');
            } else {
                point.classList.add('bottom');
            }
            
            point.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                this.handleConnectionPointMouseDown(component, terminal, point, e);
            });

            element.appendChild(point);
        });
    }

    handleConnectionPointMouseDown(component, terminal, pointEl, e) {
        this.draggingWireFrom = { component, terminal, pointEl };
        pointEl.style.background = '#ff0000';

        const handleMouseMove = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const fromPoint = this.getTerminalPosition(
                document.getElementById(`component-${component.id}`),
                terminal
            );

            if (!fromPoint || !this.tempWireLine) {
                this.tempWireLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                this.tempWireLine.setAttribute('stroke', '#000080');
                this.tempWireLine.setAttribute('stroke-width', '2');
                this.tempWireLine.setAttribute('fill', 'none');
                this.connectionsLayer.appendChild(this.tempWireLine);
            }

            const currentX = e.clientX - rect.left;
            const currentY = e.clientY - rect.top;

            if (fromPoint) {
                const d = `M ${fromPoint.x} ${fromPoint.y} L ${currentX} ${currentY}`;
                this.tempWireLine.setAttribute('d', d);
            }
        };

        const handleMouseUp = (e) => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);

            if (this.tempWireLine) {
                this.tempWireLine.remove();
                this.tempWireLine = null;
            }

            pointEl.style.background = '#000080';

            const dropTarget = document.elementFromPoint(e.clientX, e.clientY);
            if (dropTarget && dropTarget.classList.contains('connection-point')) {
                const targetComponentId = dropTarget.dataset.componentId;
                const targetTerminal = dropTarget.dataset.terminal;
                const targetComponent = this.components.find(c => c.id == targetComponentId);

                if (targetComponent && !(targetComponent.id === component.id && targetTerminal === terminal)) {
                    this.createWire(component, terminal, targetComponent, targetTerminal);
                }
            }

            this.draggingWireFrom = null;
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }

    createWire(fromComponent, fromTerminal, toComponent, toTerminal) {
        this.wires.push({
            id: Date.now(),
            fromComponentId: fromComponent.id,
            fromTerminal: fromTerminal,
            toComponentId: toComponent.id,
            toTerminal: toTerminal
        });
        this.drawWires();
    }

    drawWires() {
        this.connectionsLayer.innerHTML = '';
        this.wires.forEach(wire => {
            const fromComp = this.components.find(c => c.id === wire.fromComponentId);
            const toComp = this.components.find(c => c.id === wire.toComponentId);
            if (!fromComp || !toComp) return;

            const fromEl = document.getElementById(`component-${fromComp.id}`);
            const toEl = document.getElementById(`component-${toComp.id}`);
            if (!fromEl || !toEl) return;

            const fromPoint = this.getTerminalPosition(fromEl, wire.fromTerminal);
            const toPoint = this.getTerminalPosition(toEl, wire.toTerminal);
            if (!fromPoint || !toPoint) return;

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            const d = `M ${fromPoint.x} ${fromPoint.y} L ${toPoint.x} ${toPoint.y}`;
            line.setAttribute('d', d);
            line.setAttribute('stroke', '#000080');
            line.setAttribute('stroke-width', '2');
            line.setAttribute('fill', 'none');
            
            line.style.cursor = 'pointer';
            line.addEventListener('click', () => this.deleteWire(wire.id));

            this.connectionsLayer.appendChild(line);
        });
    }

    getTerminalPosition(element, terminal) {
        const points = element.querySelectorAll('.connection-point');
        for (let point of points) {
            if (point.dataset.terminal === terminal) {
                const rect = element.getBoundingClientRect();
                const canvasRect = this.canvas.getBoundingClientRect();
                const pointRect = point.getBoundingClientRect();
                return {
                    x: pointRect.left - canvasRect.left + 4,
                    y: pointRect.top - canvasRect.top + 4
                };
            }
        }
        return null;
    }

    handleComponentMouseDown(e, component) {
        this.selectedComponent = component;
        const rect = e.target.closest('.placed-component').getBoundingClientRect();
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
                el.style.left = x + 'px';
                el.style.top = y + 'px';
            }
            this.drawWires();
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }

    selectComponent(component, el) {
        document.querySelectorAll('.placed-component').forEach(e => e.classList.remove('selected'));
        this.selectedComponent = component;
        el.classList.add('selected');
        this.infoPanel.innerHTML = `<strong>${component.name}</strong><br>${component.description}`;
    }

    setupCanvasEvents() {
        this.canvas.addEventListener('click', (e) => {
            if (e.target === this.canvas || e.target.classList.contains('canvas-hint')) {
                document.querySelectorAll('.placed-component').forEach(el => el.classList.remove('selected'));
                this.selectedComponent = null;
                this.infoPanel.textContent = 'Select a component';
            }
        });
    }

    setupButtons() {
        document.getElementById('clear-btn').addEventListener('click', () => {
            if (confirm('Clear circuit?')) {
                this.clearCircuit();
            }
        });
    }

    deleteComponent(id) {
        this.components = this.components.filter(c => c.id !== id);
        this.wires = this.wires.filter(w => w.fromComponentId !== id && w.toComponentId !== id);
        const el = document.getElementById(`component-${id}`);
        if (el) el.remove();
        this.drawWires();
        if (this.components.length === 0) {
            this.canvas.classList.remove('has-items');
        }
    }

    deleteWire(wireId) {
        this.wires = this.wires.filter(w => w.id !== wireId);
        this.drawWires();
    }

    clearCircuit() {
        this.components = [];
        this.wires = [];
        const svg = this.connectionsLayer;
        this.canvas.innerHTML = '<p class="canvas-hint">Drag components here</p>';
        this.canvas.appendChild(svg);
        this.canvas.classList.remove('has-items');
        this.infoPanel.textContent = 'Select a component';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new CircuitPlanner();
});
